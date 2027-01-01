import { inject } from '@adonisjs/core';
import { currentSessionId } from '#app/identity/current_session';
import { appUrl } from '#config/app';
import { CreatePhoneSignInCode } from '#identity/actions/create_phone_sign_in_code';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class CreatePhoneSignInCodeController {
	constructor(private readonly createPhoneSignInCode: CreatePhoneSignInCode) {}

	async execute(ctx: HttpContext) {
		const { token, secondsLeft } = await this.createPhoneSignInCode.execute(ctx.auth.getUserOrFail(), {
			sessionId: currentSessionId(ctx),
		});

		return ctx.response.json({ url: `${appUrl}/phone/${token}`, secondsLeft });
	}
}
