import { inject } from '@adonisjs/core';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { SessionIdentifier } from '#identity/domain/session_identifier';
import type { UserIdentifier } from '#identity/domain/user_identifier';

interface IssueCodePayload {
	userId: UserIdentifier;
	tokenHash: string;
	expiresAt: Date;
}

@inject()
export class PhoneSignInCodeRepository {
	constructor(private readonly transactions: TransactionManager) {}

	/**
	 * Issuing a new code cancels the previous one.
	 */
	async replaceForUser({ userId, tokenHash, expiresAt }: IssueCodePayload) {
		const code = { token_hash: tokenHash, expires_at: expiresAt, session_id: null };

		await this.transactions
			.currentDatabase()
			.insertInto('phone_sign_in_codes')
			.values({ user_id: userId.toString(), ...code })
			.onConflict((conflict) => conflict.column('user_id').doUpdateSet(code))
			.execute();
	}

	async findValid(tokenHash: string, now: Date) {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('phone_sign_in_codes')
			.select(['user_id as userId'])
			.where('token_hash', '=', tokenHash)
			.where('expires_at', '>', now)
			.where('session_id', 'is', null)
			.executeTakeFirst();

		return record ?? null;
	}

	async recordUse(userId: UserIdentifier, sessionId: SessionIdentifier) {
		await this.transactions
			.currentDatabase()
			.updateTable('phone_sign_in_codes')
			.set({ session_id: sessionId.toString() })
			.where('user_id', '=', userId.toString())
			.execute();
	}

	async deleteForUser(userId: UserIdentifier) {
		await this.transactions
			.currentDatabase()
			.deleteFrom('phone_sign_in_codes')
			.where('user_id', '=', userId.toString())
			.execute();
	}
}
