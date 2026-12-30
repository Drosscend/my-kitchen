import { inject } from '@adonisjs/core';
import PriceHistoryTransformer from '#app/inventory/transformers/price_history_transformer';
import { PriceHistoryQuery } from '#inventory/queries/price_history_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class PriceHistoryController {
	static readonly validator = PriceHistoryQuery.validator;

	constructor(private readonly priceHistory: PriceHistoryQuery) {}

	async execute({ auth, householdId, request, response }: HttpContext) {
		const history = await this.priceHistory.execute(
			auth.getUserOrFail(),
			householdId,
			request.only(['name', 'ingredientId']),
		);

		return response.json({ history: history && new PriceHistoryTransformer(history).toObject() });
	}
}
