import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { PriceBookQuery } from '#inventory/queries/price_book_query';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

@inject()
export class PriceHistoryQuery {
	static readonly validator = vine.create({
		name: vine.string().trim().minLength(1).maxLength(100),
		ingredientId: vine.string().optional(),
	});

	constructor(private readonly priceBook: PriceBookQuery) {}

	async execute(actor: User, householdId: HouseholdIdentifier, input: InferInput<typeof PriceHistoryQuery.validator>) {
		const { name, ingredientId = null } = await PriceHistoryQuery.validator.validate(input);
		const book = await this.priceBook.execute(actor, householdId);

		return book?.historyOf({ id: ingredientId, name }) ?? null;
	}
}
