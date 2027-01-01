import { inject } from '@adonisjs/core';
import mail from '@adonisjs/mail/services/main';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { CloseSession } from '#identity/actions/close_session';
import { OpenSession } from '#identity/actions/open_session';
import { deviceOf } from '#identity/domain/device';
import { hashSecureToken, type InvalidTokenError } from '#identity/domain/secure_token';
import { SessionIdentifier } from '#identity/domain/session_identifier';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { AccountAlert } from '#identity/events/account_alert';
import PhoneSignedInMail from '#identity/mails/phone_signed_in_mail';
import { PhoneSignInCodeRepository } from '#identity/repositories/phone_sign_in_code_repository';
import { UserRepository } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

interface PhoneSignIn {
	user: User;
	sessionId: string;
	isNewSession: boolean;
}

type SignInWithPhoneCodeResult = Result<PhoneSignIn, InvalidTokenError>;

/**
 * The actor is who the phone is signed in as, if anybody: another account leaves the phone to the one of the code.
 */
@inject()
export class SignInWithPhoneCode {
	static readonly validator = vine.create({
		token: vine.string(),
		userAgent: vine.string().optional(),
		sessionId: vine.string().optional(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly codes: PhoneSignInCodeRepository,
		private readonly openSession: OpenSession,
		private readonly closeSession: CloseSession,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User | undefined,
		input: InferInput<typeof SignInWithPhoneCode.validator>,
	): Promise<SignInWithPhoneCodeResult> {
		const { token, userAgent = '', sessionId } = await SignInWithPhoneCode.validator.validate(input);
		const device = deviceOf(userAgent);

		const result = await this.transactions.run(async (): Promise<SignInWithPhoneCodeResult> => {
			const user = await this.#lockOwner(hashSecureToken(token));

			if (!user) {
				return err({ type: 'invalid_token' });
			}

			if (actor?.id === user.id && sessionId) {
				await this.codes.recordUse(user.getIdentifier(), SessionIdentifier.fromString(sessionId));

				return ok({ user, sessionId, isNewSession: false });
			}

			const openedId = await this.openSession.execute(user, { userAgent });
			await this.codes.recordUse(user.getIdentifier(), SessionIdentifier.fromString(openedId));
			await mail.sendLater(new PhoneSignedInMail(user, device, new Date()));

			return ok({ user, sessionId: openedId, isNewSession: true });
		});

		if (result.ok && result.value.isNewSession) {
			if (actor && sessionId) {
				// Apart, as it locks another account: two phones trading theirs would wait for each other.
				await this.closeSession.execute(actor, { sessionId });
			}

			await AccountAlert.dispatch(result.value.user, { type: 'phone_signed_in', device });
		}

		return result;
	}

	async #lockOwner(tokenHash: string) {
		const found = await this.codes.findValid(tokenHash, new Date());

		if (!found) {
			return null;
		}

		const user = await this.users.lockUserById(UserIdentifier.fromString(found.userId));
		// The code may have served or ended while this waited for the lock.
		const code = await this.codes.findValid(tokenHash, new Date());

		return code && user;
	}
}
