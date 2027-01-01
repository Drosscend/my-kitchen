import app from '@adonisjs/core/services/app';
import { CreatePhoneSignInCode } from '#identity/actions/create_phone_sign_in_code';
import { OpenSession } from '#identity/actions/open_session';
import { CHROME_ON_WINDOWS } from '#tests/helpers/push';
import type { User } from '#identity/domain/user';

export const SAFARI_ON_IPHONE =
	'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';

export async function openComputer(user: User) {
	const openSession = await app.container.make(OpenSession);

	return openSession.execute(user, { userAgent: CHROME_ON_WINDOWS });
}

export async function showPhoneCode(user: User, computer: string) {
	const createPhoneSignInCode = await app.container.make(CreatePhoneSignInCode);
	const { token } = await createPhoneSignInCode.execute(user, { sessionId: computer });

	return token;
}
