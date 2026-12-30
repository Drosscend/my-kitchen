import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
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
		const { ally, auth, i18n, response, session } = ctx;
		const linkingUserId = session.pull('google_link_user_id');

		if (auth.user && auth.user.id !== linkingUserId) {
			return response.redirect().toRoute('households.section', { section: 'inventory' });
		}

		const startRoute = auth.user ? 'account.show' : 'session.create';

		if (!isGoogleSignInEnabled) {
			session.flash('error', i18n.t('refusals.google_unavailable'));

			return response.redirect().toRoute(startRoute);
		}

		const google = ally.use('google');

		if (google.accessDenied()) {
			session.flash('error', i18n.t('refusals.google_cancelled'));

			return response.redirect().toRoute(startRoute);
		}

		if (google.stateMisMatch() || google.hasError()) {
			session.flash('error', i18n.t('refusals.google_failed'));

			return response.redirect().toRoute(startRoute);
		}

		const profile = await google.user();

		return auth.user ? this.#link(ctx, auth.user, profile) : this.#signIn(ctx, profile);
	}

	async #link({ response, session, i18n }: HttpContext, user: User, profile: GoogleProfile) {
		const result = await this.linkGoogleAccount.execute(user, { googleId: String(profile.id) });

		if (result.ok) {
			session.flash('success', i18n.t('notices.google_linked'));
		} else {
			session.flash('error', refusalText(i18n, result.error));
		}

		return response.redirect().toRoute('account.show');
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
			session.flash(
				'error',
				result.error.type === 'email_already_taken'
					? i18n.t('refusals.google_email_taken')
					: refusalText(i18n, result.error),
			);

			return response.redirect().toRoute('session.create');
		}

		if (result.value.isNewAccount) {
			session.flash('event', { name: 'signup-complete', data: { method: 'google' } });
		}

		await auth.use('web').login(result.value.user);

		return response.redirect().toIntendedRoute('households.section', { section: 'inventory' });
	}
}
