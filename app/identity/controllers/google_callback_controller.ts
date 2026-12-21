import { inject } from '@adonisjs/core';
import { identityErrorMessages } from '#app/identity/error_messages';
import { isGoogleSignInEnabled } from '#config/ally';
import { LinkGoogleAccount } from '#identity/actions/link_google_account';
import { SignInWithGoogle, type SignInWithGoogleError } from '#identity/actions/sign_in_with_google';
import type { User } from '#identity/domain/user';
import type { GoogleDriver } from '@adonisjs/ally/drivers/google';
import type { HttpContext } from '@adonisjs/core/http';

type GoogleProfile = Awaited<ReturnType<GoogleDriver['user']>>;

const errorMessages = {
	google_email_unverified: "Ton adresse Google n'est pas confirmée",
	account_email_unverified:
		"Un compte existe déjà pour cette adresse sans être confirmé : connecte-toi avec ton mot de passe pour la confirmer d'abord",
	invalid_email_address: identityErrorMessages.invalid_email_address,
	email_already_taken: 'Cette adresse est déjà liée à un autre compte Google',
} satisfies Record<SignInWithGoogleError['type'], string>;

@inject()
export default class GoogleCallbackController {
	constructor(
		private readonly signInWithGoogle: SignInWithGoogle,
		private readonly linkGoogleAccount: LinkGoogleAccount,
	) {}

	/**
	 * Redirects drop the query string: it carries the authorization code.
	 */
	async execute(ctx: HttpContext) {
		const { ally, auth, response, session } = ctx;
		const linkingUserId = session.pull('google_link_user_id');

		if (auth.user && auth.user.id !== linkingUserId) {
			return response.redirect().withQs(false).toRoute('households.section', { section: 'inventory' });
		}

		const startRoute = auth.user ? 'account.show' : 'session.create';

		if (!isGoogleSignInEnabled) {
			session.flash('error', "La connexion avec Google n'est pas disponible");

			return response.redirect().withQs(false).toRoute(startRoute);
		}

		const google = ally.use('google');

		if (google.accessDenied()) {
			session.flash('error', 'Connexion avec Google annulée');

			return response.redirect().withQs(false).toRoute(startRoute);
		}

		if (google.stateMisMatch() || google.hasError()) {
			session.flash('error', 'La connexion avec Google a échoué, réessaie');

			return response.redirect().withQs(false).toRoute(startRoute);
		}

		const profile = await google.user();

		return auth.user ? this.#link(ctx, auth.user, profile) : this.#signIn(ctx, profile);
	}

	async #link({ response, session }: HttpContext, user: User, profile: GoogleProfile) {
		const result = await this.linkGoogleAccount.execute(user, { googleId: String(profile.id) });

		if (result.ok) {
			session.flash('success', 'Compte Google lié');
		} else {
			session.flash('error', identityErrorMessages[result.error.type]);
		}

		return response.redirect().withQs(false).toRoute('account.show');
	}

	async #signIn({ auth, response, session }: HttpContext, profile: GoogleProfile) {
		const result = await this.signInWithGoogle.execute({
			googleId: String(profile.id),
			email: String(profile.email ?? ''),
			isEmailVerified: profile.emailVerificationState === 'verified',
			name: profile.original?.given_name ?? profile.name ?? null,
		});

		if (!result.ok) {
			session.flash('error', errorMessages[result.error.type]);

			return response.redirect().withQs(false).toRoute('session.create');
		}

		if (result.value.isNewAccount) {
			session.flash('event', { name: 'signup-complete', data: { method: 'google' } });
		}

		await auth.use('web').login(result.value.user);

		return response.redirect().withQs(false).toIntendedRoute('households.section', { section: 'inventory' });
	}
}
