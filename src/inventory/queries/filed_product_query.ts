import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { fileProduct } from '#inventory/domain/pantry_product';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ShoppingPlaceRepository } from '#inventory/repositories/shopping_place_repository';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

/**
 * Where a name somebody types would go. Null when nothing tells, or when the household is not one of the user.
 */
@inject()
export class FiledProductQuery {
	static readonly validator = vine.create({
		name: vine.string().trim().minLength(1).maxLength(100),
	});

	constructor(
		private readonly pantryProducts: PantryProductsQuery,
		private readonly shoppingPlaces: ShoppingPlaceRepository,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier, input: InferInput<typeof FiledProductQuery.validator>) {
		const { name } = await FiledProductQuery.validator.validate(input);
		const products = await this.pantryProducts.execute(actor, householdId);

		if (!products) {
			return null;
		}

		const places = await this.shoppingPlaces.listForHousehold(householdId);

		return fileProduct(name, actor.locale, [...products, ...places]);
	}
}
