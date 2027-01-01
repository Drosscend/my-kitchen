import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { SendTestPush } from '#notifications/actions/send_test_push';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class SendTestPushController {
	constructor(private readonly sendTestPush: SendTestPush) {}

	async execute({ response, auth, session, params, i18n }: HttpContext) {
		const result = await this.sendTestPush.execute(auth.getUserOrFail(), { deviceId: params.id });

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		session.flash('success', i18n.t('notices.test_sent'));

		return response.redirect().toRoute('account.devices.show');
	}
}
