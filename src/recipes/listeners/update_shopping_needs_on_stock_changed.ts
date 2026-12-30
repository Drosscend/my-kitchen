import { inject } from '@adonisjs/core';
import { UpdateShoppingNeeds } from '#recipes/actions/update_shopping_needs';
import type { StockChanged } from '#inventory/events/stock_changed';

@inject()
export default class UpdateShoppingNeedsOnStockChanged {
	constructor(private readonly updateShoppingNeeds: UpdateShoppingNeeds) {}

	async handle({ user, householdId }: StockChanged) {
		await this.updateShoppingNeeds.execute(user, { householdId: householdId.toString() });
	}
}
