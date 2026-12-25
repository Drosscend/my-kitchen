import { inject } from '@adonisjs/core';
import { I18n } from '@adonisjs/i18n';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRepository } from '#households/repositories/household_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

@inject()
export class CreateHousehold {
	constructor(
		private readonly households: HouseholdRepository,
		private readonly transactions: TransactionManager,
		private readonly i18n: I18n,
	) {}

	async execute(actor: User) {
		const id = HouseholdIdentifier.generate();

		await this.transactions.run(() =>
			this.households.create({
				id,
				name: this.i18n.t('defaults.household_name', { name: actor.name }),
				creatorId: actor.getIdentifier(),
			}),
		);

		return id;
	}
}
