import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { isGoogleSignInEnabled } from '#config/ally';
import { localeOf } from '#core/domain/locale';
import { LinkGoogleAccount } from '#identity/actions/link_google_account';
import { SignInWithGoogle } from '#identity/actions/sign_in_with_google';
import type { User } from '#identity/domain/user';
import type { GoogleDriver } from '@adonisjs/ally/drivers/google';
import type { HttpContext } from '@adonisjs/core/http';

type GoogleProfile = Awaited<ReturnType<GoogleDriver['user']>>;

@inject()
export default class GoogleCallbackController {
	constructor(
		private readonly signInWithGoogle: SignInWithGoogle,
		private readonly linkGoogleAccount: LinkGoogleAccount,
	) {}

	async execute(ctx: HttpContext) {
		const { ally, auth, response, session } = ctx;
		const linkingUserId = session.pull('google_link_user_id');

		if (auth.user && auth.user.id !== linkingUserId) {
			return response.redirect().toRoute('households.section', { section: 'inventory' });
		}

		const startUrl = auth.user ? urlFor('account.connection.show') : urlFor('session.create');

		if (!isGoogleSignInEnabled) {
			throw new OperationRefused({ type: 'google_unavailable' }, startUrl);
		}

		const google = ally.use('google');

		if (google.accessDenied()) {
			throw new OperationRefused({ type: 'google_cancelled' }, startUrl);
		}

		if (google.stateMisMatch() || google.hasError()) {
			throw new OperationRefused({ type: 'google_failed' }, startUrl);
		}

		const profile = await google.user();

		return auth.user ? this.#link(ctx, auth.user, profile) : this.#signIn(ctx, profile);
	}

	async #link({ response, session, i18n }: HttpContext, user: User, profile: GoogleProfile) {
		const result = await this.linkGoogleAccount.execute(user, { googleId: String(profile.id) });

		if (!result.ok) {
			throw new OperationRefused(result.error, urlFor('account.connection.show'));
		}

		session.flash('success', i18n.t('notices.google_linked'));

		return response.redirect().toRoute('account.connection.show');
	}

	async #signIn({ auth, i18n, response, session }: HttpContext, profile: GoogleProfile) {
		const result = await this.signInWithGoogle.execute({
			googleId: String(profile.id),
			email: String(profile.email ?? ''),
			isEmailVerified: profile.emailVerificationState === 'verified',
			name: profile.original?.given_name ?? profile.name ?? null,
			locale: localeOf(i18n.locale),
			timeZone: session.pull('time_zone'),
		});

		if (!result.ok) {
			throw new OperationRefused(
				result.error.type === 'email_already_taken' ? { type: 'google_email_taken' } : result.error,
				urlFor('session.create'),
			);
		}

		if (result.value.isNewAccount) {
			session.flash('event', { name: 'signup-complete', data: { method: 'google' } });
		}

		await auth.use('web').login(result.value.user);
		session.flash('hasSignedIn', true);

		return response.redirect().toIntendedRoute('households.section', { section: 'inventory' });
	}
}
