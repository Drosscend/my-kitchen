import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { ShoppingTripRepository } from '#inventory/repositories/shopping_trip_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { ShoppingTripNotFoundError } from '#inventory/domain/spending';
import type { InferInput } from '@vinejs/vine/types';

type RemoveShoppingTripResult = Result<void, HouseholdNotFoundError | ShoppingTripNotFoundError>;

/**
 * Only the memory of it goes: what was bought stays in the pantry.
 */
@inject()
export class RemoveShoppingTrip {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly trips: ShoppingTripRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof RemoveShoppingTrip.validator>,
	): Promise<RemoveShoppingTripResult> {
		const { householdId, id } = await RemoveShoppingTrip.validator.validate(input);

		return this.transactions.run(async (): Promise<RemoveShoppingTripResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			const isRemoved = await this.trips.delete(householdId, id);

			return isRemoved ? ok(undefined) : err({ type: 'shopping_trip_not_found' });
		});
	}
}
