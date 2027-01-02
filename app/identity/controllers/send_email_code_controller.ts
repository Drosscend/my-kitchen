import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { SendEmailCode } from '#identity/actions/send_email_code';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class SendEmailCodeController {
	static readonly validator = SendEmailCode.validator;

	constructor(private readonly sendEmailCode: SendEmailCode) {}

	async execute({ auth, i18n, request, response, session }: HttpContext) {
		const result = await this.sendEmailCode.execute(auth.getUserOrFail(), request.only(['email']));

		if (result.ok) {
			session.flash('success', i18n.t('notices.email_code_sent'));
		} else if (result.error.type !== 'email_already_verified') {
			session.flashInputErrors({ email: refusalText(i18n, result.error) });
		}

		return response.redirect().toRoute('verification.notice');
	}
}
