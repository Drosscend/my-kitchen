import { inject } from '@adonisjs/core';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';

/**
 * It takes no actor: whoever it is about may have just left. For the capabilities above, never for a door.
 */
@inject()
export class HouseholdMemberIdsQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(householdId: HouseholdIdentifier): Promise<UserIdentifier[]> {
		const members = await this.transactions
			.currentDatabase()
			.selectFrom('household_members')
			.select('user_id')
			.where('household_id', '=', householdId.toString())
			.execute();

		return members.map(({ user_id: userId }) => UserIdentifier.fromString(userId));
	}
}
