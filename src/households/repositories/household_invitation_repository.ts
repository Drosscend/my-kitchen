import { inject } from '@adonisjs/core';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { InvitationIdentifier } from '#households/domain/household_invitation';
import type { EmailAddress } from '#identity/domain/email_address';
import type { UserIdentifier } from '#identity/domain/user_identifier';

interface CreateInvitationPayload {
	id: InvitationIdentifier;
	householdId: HouseholdIdentifier;
	invitedById: UserIdentifier;
	/**
	 * Null for a link the creator hands out themselves.
	 */
	email: EmailAddress | null;
	tokenHash: string;
	expiresAt: Date;
}

export interface InvitationRecord {
	id: string;
	householdId: string;
	email: string | null;
}

@inject()
export class HouseholdInvitationRepository {
	constructor(private readonly transactions: TransactionManager) {}

	/**
	 * One invitation per address and household: inviting it again sends a
	 * new link and cancels the previous one.
	 */
	async create(payload: CreateInvitationPayload) {
		const database = this.transactions.currentDatabase();

		if (payload.email) {
			await database
				.deleteFrom('household_invitations')
				.where('household_id', '=', payload.householdId.toString())
				.where('email', '=', payload.email.toString())
				.execute();
		}

		await database
			.insertInto('household_invitations')
			.values({
				id: payload.id.toString(),
				household_id: payload.householdId.toString(),
				invited_by_id: payload.invitedById.toString(),
				email: payload.email?.toString() ?? null,
				token_hash: payload.tokenHash,
				expires_at: payload.expiresAt,
			})
			.execute();
	}

	async findValidByTokenHash(tokenHash: string, now: Date): Promise<InvitationRecord | null> {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('household_invitations')
			.select(['id', 'household_id as householdId', 'email'])
			.where('token_hash', '=', tokenHash)
			.where('expires_at', '>', now)
			.executeTakeFirst();

		return record ?? null;
	}

	async findValidForEmail(id: string, email: string, now: Date): Promise<InvitationRecord | null> {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('household_invitations')
			.select(['id', 'household_id as householdId', 'email'])
			.where('id', '=', id)
			.where('email', '=', email)
			.where('expires_at', '>', now)
			.executeTakeFirst();

		return record ?? null;
	}

	/**
	 * Returns whether the household had this invitation.
	 */
	async deleteFromHousehold(householdId: HouseholdIdentifier, id: string) {
		const result = await this.transactions
			.currentDatabase()
			.deleteFrom('household_invitations')
			.where('household_id', '=', householdId.toString())
			.where('id', '=', id)
			.executeTakeFirst();

		return result.numDeletedRows > 0n;
	}

	/**
	 * Ends the invitations a removed member could come back with: the links
	 * open to whoever holds them, and the one sent to their address.
	 */
	async deleteOpenTo(householdId: HouseholdIdentifier, email: string) {
		await this.transactions
			.currentDatabase()
			.deleteFrom('household_invitations')
			.where('household_id', '=', householdId.toString())
			.where((eb) => eb.or([eb('email', 'is', null), eb('email', '=', email)]))
			.execute();
	}

	/**
	 * Returns whether the address had this invitation, still open.
	 */
	async deleteValidForEmail(id: string, email: string, now: Date) {
		const result = await this.transactions
			.currentDatabase()
			.deleteFrom('household_invitations')
			.where('id', '=', id)
			.where('email', '=', email)
			.where('expires_at', '>', now)
			.executeTakeFirst();

		return result.numDeletedRows > 0n;
	}

	async deleteExpired(now: Date) {
		await this.transactions
			.currentDatabase()
			.deleteFrom('household_invitations')
			.where('expires_at', '<=', now)
			.execute();
	}

	async delete(id: string) {
		await this.transactions.currentDatabase().deleteFrom('household_invitations').where('id', '=', id).execute();
	}
}
