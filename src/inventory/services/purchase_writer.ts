import { inject } from '@adonisjs/core';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { AddIngredientBatch } from '#inventory/actions/add_ingredient_batch';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { Amount } from '#inventory/domain/amount';
import type { ExpiryKind, IngredientCategory, IngredientState } from '#inventory/domain/catalog';

export interface Purchase {
	ingredientId: string | null;
	name: string;
	category: IngredientCategory;
	state: IngredientState;
	amount: Amount;
	expiresOn: string | null;
	expiryKind?: ExpiryKind;
}

@inject()
export class PurchaseWriter {
	constructor(
		private readonly addIngredient: AddIngredient,
		private readonly addIngredientBatch: AddIngredientBatch,
	) {}

	/**
	 * A purchase that cannot be counted with its ingredient, three onions beside 500 g, becomes another ingredient.
	 */
	async store(
		actor: User,
		householdId: HouseholdIdentifier,
		{ ingredientId, name, category, state, amount, expiresOn, expiryKind }: Purchase,
	) {
		const batch = { householdId: householdId.toString(), ...amount, expiresOn, expiryKind };

		const restocked = ingredientId
			? await this.addIngredientBatch.execute(actor, { ...batch, id: ingredientId })
			: null;

		const result =
			restocked && (restocked.ok || restocked.error.type !== 'incompatible_unit')
				? restocked
				: await this.addIngredient.execute(actor, { ...batch, name, category, state });

		if (!result.ok) {
			throw new Error(`Cannot store the validated purchase of ${name}: ${result.error.type}`);
		}

		return result.value;
	}
}
