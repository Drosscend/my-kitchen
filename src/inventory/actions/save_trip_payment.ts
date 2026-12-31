import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { defaultInventorySettings } from '#inventory/domain/inventory_settings';
import { InventorySettingsRepository } from '#inventory/repositories/inventory_settings_repository';
import { ShoppingTripRepository } from '#inventory/repositories/shopping_trip_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { NonFoodOverTotalError, ShoppingTripNotFoundError } from '#inventory/domain/spending';
import type { InferInput } from '@vinejs/vine/types';

type SaveTripPaymentResult = Result<void, HouseholdNotFoundError | ShoppingTripNotFoundError | NonFoodOverTotalError>;

/**
 * Where a shop was made and what it cost, both optional.
 */
@inject()
export class SaveTripPayment {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
		shop: vine
			.object({
				name: vine.string().trim().minLength(1).maxLength(60),
				town: vine.string().trim().minLength(1).maxLength(60).nullable(),
			})
			.nullable(),
		total: vine.number().withoutDecimals().min(1).max(100_000_000).nullable(),
		nonFoodTotal: vine.number().withoutDecimals().min(0).nullable(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly trips: ShoppingTripRepository,
		private readonly settings: InventorySettingsRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof SaveTripPayment.validator>): Promise<SaveTripPaymentResult> {
		const { householdId, id, shop, total, nonFoodTotal } = await SaveTripPayment.validator.validate(input);

		if ((nonFoodTotal ?? 0) > (total ?? 0)) {
			return err({ type: 'non_food_over_total' });
		}

		return this.transactions.run(async (): Promise<SaveTripPaymentResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			const isSaved = await this.trips.savePayment(householdId, id, { shop, total, nonFoodTotal });

			if (!isSaved) {
				return err({ type: 'shopping_trip_not_found' });
			}

			if (total !== null) {
				await this.settings.settle(householdId, defaultInventorySettings(actor.locale));
			}

			return ok(undefined);
		});
	}
}
