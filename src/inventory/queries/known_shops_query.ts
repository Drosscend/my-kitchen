import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { Shop } from '#inventory/domain/shop';

/**
 * The shops a member said or a receipt told, the last one first.
 */
@inject()
export class KnownShopsQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<Shop[] | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		return this.transactions
			.currentDatabase()
			.selectFrom('shopping_trips')
			.select(['shop as name', 'town'])
			.where('household_id', '=', householdId.toString())
			.where('shop', 'is not', null)
			.$narrowType<{ name: string }>()
			.groupBy(['shop', 'town'])
			.orderBy((eb) => eb.fn.max('created_at'), 'desc')
			.execute();
	}
}
