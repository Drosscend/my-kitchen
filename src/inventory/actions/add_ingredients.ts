import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdLock } from '#households/services/household_lock';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { amountOf, type InvalidPackError } from '#inventory/domain/amount';
import { stateOf } from '#inventory/domain/catalog';
import {
	validateNewExpiryDate,
	type InvalidExpiryDateError,
	type MissingExpiryDateError,
} from '#inventory/domain/expiry';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { Ingredient } from '#inventory/domain/ingredient';
import type { InferInput } from '@vinejs/vine/types';

type AddIngredientsResult = Result<
	Ingredient[],
	HouseholdNotFoundError | MissingExpiryDateError | ((InvalidExpiryDateError | InvalidPackError) & { name: string })
>;

/**
 * All or nothing: a refusal names every product to correct, so the list is sent again once.
 */
@inject()
export class AddIngredients {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		ingredients: vine.array(vine.object(AddIngredient.validator.schema.omit(['householdId']))),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly settings: InventorySettingsQuery,
		private readonly addIngredient: AddIngredient,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof AddIngredients.validator>): Promise<AddIngredientsResult> {
		const { householdId, ingredients } = await AddIngredients.validator.validate(input);

		return this.transactions.run(async (): Promise<AddIngredientsResult> => {
			await this.household.acquire(householdId);
			const settings = await this.settings.execute(actor, householdId);

			if (!settings) {
				return err({ type: 'household_not_found' });
			}

			const refused = ingredients.flatMap(({ name, category, state: said, expiresOn, ...amount }) => {
				const state = stateOf(category, said);
				const pack = amountOf(amount);
				const date = validateNewExpiryDate({ name, state }, expiresOn, settings.tracksExpiry);

				return [pack, date].flatMap((result) => (result.ok ? [] : [{ ...result.error, name }]));
			});

			if (refused.length > 0) {
				const [{ type }] = refused;
				const names = refused.filter((error) => error.type === type).map(({ name }) => name);

				return err({ type, name: names.join(', ') });
			}

			const added = new Map<string, Ingredient>();

			for (const ingredient of ingredients) {
				const result = await this.addIngredient.execute(actor, { ...ingredient, householdId: householdId.toString() });

				if (!result.ok) {
					throw new Error(`Cannot add a validated ingredient: ${result.error.type}`);
				}

				added.set(result.value.id, result.value);
			}

			return ok([...added.values()]);
		});
	}
}
