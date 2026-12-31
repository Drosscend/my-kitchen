import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { amountOf, type InvalidPackError } from '#inventory/domain/amount';
import { CONTAINER_VALUES, defaultState, INGREDIENT_UNIT_VALUES } from '#inventory/domain/catalog';
import { ShoppingTripRepository } from '#inventory/repositories/shopping_trip_repository';
import { PurchaseWriter } from '#inventory/services/purchase_writer';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { ShoppingTripNotFoundError } from '#inventory/domain/spending';
import type { InferInput } from '@vinejs/vine/types';

type StoreTripItemResult = Result<void, HouseholdNotFoundError | ShoppingTripNotFoundError | InvalidPackError>;

/**
 * Something bought that is no food, such as detergent, joins the pantry after the trip.
 */
@inject()
export class StoreTripItem {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		tripId: vine.string(),
		itemId: vine.string().regex(/^\d{1,18}$/),
		name: vine.string().trim().minLength(1).maxLength(100),
		amount: vine.object({
			quantity: vine.number().positive(),
			unit: vine.enum(INGREDIENT_UNIT_VALUES),
			container: vine.enum(CONTAINER_VALUES).nullable().optional(),
			size: vine.number().positive().nullable().optional(),
		}),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly trips: ShoppingTripRepository,
		private readonly purchases: PurchaseWriter,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof StoreTripItem.validator>): Promise<StoreTripItemResult> {
		const { householdId, tripId, itemId, name, ...said } = await StoreTripItem.validator.validate(input);
		const amount = amountOf(said.amount);

		if (!amount.ok) {
			return amount;
		}

		return this.transactions.run(async (): Promise<StoreTripItemResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			const item = await this.trips.findLeftOut(householdId, { tripId, itemId });

			if (!item) {
				return err({ type: 'shopping_trip_not_found' });
			}

			const ingredient = await this.purchases.store(actor, householdId, {
				ingredientId: null,
				name,
				category: item.category,
				state: defaultState(item.category),
				amount: amount.value,
				expiresOn: null,
			});

			await this.trips.linkItem(itemId, ingredient.id);

			return ok(undefined);
		});
	}
}
