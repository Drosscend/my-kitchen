import { inject } from '@adonisjs/core';
import i18nManager from '@adonisjs/i18n/services/main';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRepository } from '#households/repositories/household_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

@inject()
export class CreateHousehold {
	constructor(
		private readonly households: HouseholdRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User) {
		const id = HouseholdIdentifier.generate();

		await this.transactions.run(() =>
			this.households.create({
				id,
				name: i18nManager.locale(actor.locale).t('defaults.household_name', { name: actor.name }),
				creatorId: actor.getIdentifier(),
			}),
		);

		return id;
	}
}
