import { inject } from '@adonisjs/core';
import { avatarOf, type AvatarName } from '#core/domain/avatar';
import { hashSecureToken } from '#identity/domain/secure_token';
import { TransactionManager } from '#shared/services/transaction_manager';

export interface PhoneSignInCodeView {
	userId: string;
	name: string;
	avatar: AvatarName;
}

/**
 * The account a code leads to. Previews of links open it too, so reading it changes nothing.
 */
@inject()
export class PhoneSignInCodeQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(token: string): Promise<PhoneSignInCodeView | null> {
		const code = await this.transactions
			.currentDatabase()
			.selectFrom('phone_sign_in_codes')
			.innerJoin('users', 'users.id', 'phone_sign_in_codes.user_id')
			.select(['users.id as userId', 'users.name', 'users.avatar'])
			.where('phone_sign_in_codes.token_hash', '=', hashSecureToken(token))
			.where('phone_sign_in_codes.expires_at', '>', new Date())
			.where('phone_sign_in_codes.session_id', 'is', null)
			.executeTakeFirst();

		return code ? { ...code, avatar: avatarOf(code.avatar) } : null;
	}
}
