import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { CURRENCY_VALUES, defaultSpendingSettings } from '#inventory/domain/spending';
import { ShoppingTripRepository } from '#inventory/repositories/shopping_trip_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { NotCreatorError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type UpdateSpendingSettingsResult = Result<void, NotCreatorError>;

/**
 * The creator decides for the whole household, as for the expiry warnings. The totals said so far are kept.
 */
@inject()
export class UpdateSpendingSettings {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		isTracked: vine.boolean().optional(),
		currency: vine.enum(CURRENCY_VALUES).optional(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly trips: ShoppingTripRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof UpdateSpendingSettings.validator>,
	): Promise<UpdateSpendingSettingsResult> {
		const { householdId, isTracked, currency } = await UpdateSpendingSettings.validator.validate(input);

		return this.transactions.run(async (): Promise<UpdateSpendingSettingsResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (role !== 'creator') {
				return err({ type: 'not_creator' });
			}

			const current = (await this.trips.findSettings(householdId)) ?? defaultSpendingSettings(actor.locale);

			await this.trips.saveSettings(householdId, {
				isTracked: isTracked ?? current.isTracked,
				currency: currency ?? current.currency,
			});

			return ok(undefined);
		});
	}
}
