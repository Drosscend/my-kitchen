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

interface InvitationRecord {
	householdId: string;
}

@inject()
export class HouseholdInvitationRepository {
	constructor(private readonly transactions: TransactionManager) {}

	/**
	 * Inviting an address again cancels its previous link.
	 */
	async create(payload: CreateInvitationPayload) {
		if (payload.email) {
			await this.deleteSentTo(payload.householdId, payload.email.toString());
		}

		await this.transactions
			.currentDatabase()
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
			.select('household_id as householdId')
			.where('token_hash', '=', tokenHash)
			.where('expires_at', '>', now)
			.executeTakeFirst();

		return record ?? null;
	}

	async findValidForEmail(id: string, email: string, now: Date): Promise<InvitationRecord | null> {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('household_invitations')
			.select('household_id as householdId')
			.where('id', '=', id)
			.where('email', '=', email)
			.where('expires_at', '>', now)
			.executeTakeFirst();

		return record ?? null;
	}

	async deleteFromHousehold(householdId: HouseholdIdentifier, id: string) {
		const result = await this.transactions
			.currentDatabase()
			.deleteFrom('household_invitations')
			.where('household_id', '=', householdId.toString())
			.where('id', '=', id)
			.executeTakeFirst();

		return result.numDeletedRows > 0n;
	}

	async deleteOpenTo(householdId: HouseholdIdentifier, email: string) {
		await this.transactions
			.currentDatabase()
			.deleteFrom('household_invitations')
			.where('household_id', '=', householdId.toString())
			.where((eb) => eb.or([eb('email', 'is', null), eb('email', '=', email)]))
			.execute();
	}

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

	async deleteSentTo(householdId: HouseholdIdentifier, email: string) {
		await this.transactions
			.currentDatabase()
			.deleteFrom('household_invitations')
			.where('household_id', '=', householdId.toString())
			.where('email', '=', email)
			.execute();
	}
}
