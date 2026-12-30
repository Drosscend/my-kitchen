import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { suggestedShops } from '#inventory/domain/spending';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

@inject()
export class SuggestedShopsQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<string[] | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const records = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_trips')
			.select('shop')
			.where('household_id', '=', householdId.toString())
			.where('shop', 'is not', null)
			.$narrowType<{ shop: string }>()
			.groupBy('shop')
			.orderBy((eb) => eb.fn.max('created_at'), 'desc')
			.execute();

		return suggestedShops(
			records.map(({ shop }) => shop),
			actor.locale,
		);
	}
}
