import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { INGREDIENT_CATEGORY_VALUES, INGREDIENT_STATE_VALUES, INGREDIENT_UNIT_VALUES } from '#inventory/domain/catalog';
import { placesAfterRename, placesWith } from '#inventory/domain/shopping_place';
import { IngredientRepository } from '#inventory/repositories/ingredient_repository';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { ShoppingPlaceRepository } from '#inventory/repositories/shopping_place_repository';
import { StockWriter, type StockChange } from '#inventory/services/stock_writer';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { Ingredient, IngredientNotFoundError } from '#inventory/domain/ingredient';
import type { InferInput } from '@vinejs/vine/types';

type UpdateIngredientResult = Result<StockChange, HouseholdNotFoundError | IngredientNotFoundError>;

@inject()
export class UpdateIngredient {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
		name: vine.string().trim().minLength(1).maxLength(100).optional(),
		quantity: vine.number().min(0).optional(),
		unit: vine.enum(INGREDIENT_UNIT_VALUES).optional(),
		category: vine.enum(INGREDIENT_CATEGORY_VALUES).optional(),
		state: vine.enum(INGREDIENT_STATE_VALUES).optional(),
		lowStockThreshold: vine.number().min(0).optional(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly ingredients: IngredientRepository,
		private readonly shoppingItems: ShoppingItemRepository,
		private readonly shoppingPlaces: ShoppingPlaceRepository,
		private readonly stock: StockWriter,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof UpdateIngredient.validator>): Promise<UpdateIngredientResult> {
		const { householdId, id, ...changes } = await UpdateIngredient.validator.validate(input);

		return this.transactions.run(async (): Promise<UpdateIngredientResult> => {
			await this.household.acquire(householdId);
			const ingredient = await this.ingredients.lock(householdId, id);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			if (!ingredient) {
				return err({ type: 'ingredient_not_found' });
			}

			const updated = ingredient.with(changes, new Date());

			if (updated.name !== ingredient.name) {
				await this.#keepPlace(householdId, ingredient, updated);
			}

			const change = await this.stock.save(actor, ingredient, updated);

			return ok(change);
		});
	}

	async #keepPlace(householdId: HouseholdIdentifier, before: Ingredient, after: Ingredient) {
		const listed = await this.shoppingItems.listForHousehold(householdId);
		const remembered = await this.shoppingPlaces.listForHousehold(householdId);
		const places = placesAfterRename(placesWith(remembered, listed).places, before, after);

		if (places) {
			await this.shoppingPlaces.replace(householdId, places);
		}
	}
}
