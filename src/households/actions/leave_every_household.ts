import { inject } from '@adonisjs/core';
import { HouseholdRepository } from '#households/repositories/household_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

@inject()
export class LeaveEveryHousehold {
	constructor(
		private readonly households: HouseholdRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User) {
		await this.transactions.run(async () => {
			for (const householdId of await this.households.lockOfMember(actor.getIdentifier())) {
				await this.households.removeMember(householdId, actor.getIdentifier());
				await this.households.deleteIfEmpty(householdId);
			}
		});
	}
}
