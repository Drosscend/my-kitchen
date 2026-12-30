import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { Receipt } from '#inventory/domain/receipt';

export type ReceiptToCheck = Receipt & { id: string };

/**
 * The receipts read that nobody checked yet, the first one read first.
 */
@inject()
export class ReceiptsToCheckQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<ReceiptToCheck[] | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const records = await this.transactions
			.currentDatabase()
			.selectFrom('receipt_readings')
			.select((eb) => ['id', eb.ref('content').$castTo<Receipt>().as('receipt')])
			.where('household_id', '=', householdId.toString())
			.where('content', 'is not', null)
			.orderBy('created_at')
			.execute();

		return records.map(({ id, receipt }) => ({ id, ...receipt }));
	}
}
