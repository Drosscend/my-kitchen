import { inject } from '@adonisjs/core';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

/**
 * The creator manages a household, every member manages its content.
 */
export type HouseholdRole = 'creator' | 'member';

/**
 * The single check of what an actor may do in a household, for every
 * capability: read afresh by each operation, null for someone outside it.
 */
@inject()
export class HouseholdRoleQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(actor: User, householdId: HouseholdIdentifier) {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('household_members')
			.innerJoin('households', 'households.id', 'household_members.household_id')
			.select('households.creator_id as creatorId')
			.where('household_members.household_id', '=', householdId.toString())
			.where('household_members.user_id', '=', actor.id)
			.executeTakeFirst();

		if (!record) {
			return null;
		}

		return (record.creatorId === actor.id ? 'creator' : 'member') satisfies HouseholdRole;
	}
}
