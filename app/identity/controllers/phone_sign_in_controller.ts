import { inject } from '@adonisjs/core';
import { adoptSession, currentSessionId } from '#app/identity/current_session';
import PhoneSignInCodeTransformer from '#app/identity/transformers/phone_sign_in_code_transformer';
import { SignInWithPhoneCode } from '#identity/actions/sign_in_with_phone_code';
import { PhoneSignInCodeQuery } from '#identity/queries/phone_sign_in_code_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class PhoneSignInController {
	constructor(
		private readonly phoneSignInCode: PhoneSignInCodeQuery,
		private readonly signInWithPhoneCode: SignInWithPhoneCode,
	) {}

	async render({ auth, inertia, params, response }: HttpContext) {
		const token: string = params.token;
		const code = await this.phoneSignInCode.execute(token);

		if (!code) {
			response.status(404);
		}

		return inertia.render('phone/show', {
			token,
			account: code ? PhoneSignInCodeTransformer.transform(code) : null,
			isSignedIn: code !== null && code.userId === auth.user?.id,
		});
	}

	async execute(ctx: HttpContext) {
		const { auth, params, request, response, session } = ctx;

		const result = await this.signInWithPhoneCode.execute(auth.user, {
			token: params.token,
			userAgent: request.header('user-agent'),
			sessionId: auth.user && currentSessionId(ctx),
		});

		if (!result.ok) {
			// The page of the code tells it is no longer valid.
			return response.redirect().toRoute('phone.show', { token: params.token });
		}

		if (!result.value.isNewSession) {
			return response.redirect().toRoute('households.section', { section: 'inventory' });
		}

		adoptSession(ctx, result.value.sessionId);
		session.flash('hasSignedIn', true);
		session.flash('event', { name: 'phone-sign-in' });

		return response.redirect().toRoute('phone.install');
	}
}
