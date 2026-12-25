import { inject } from '@adonisjs/core';
import { formatInventoryMarkdown } from '#app/inventory/inventory_markdown';
import { InventoryQuery } from '#inventory/queries/inventory_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class InventoryMarkdownController {
	constructor(private readonly inventory: InventoryQuery) {}

	async execute({ auth, householdId, response, i18n }: HttpContext) {
		const ingredients = await this.inventory.execute(auth.getUserOrFail(), { householdId: householdId.toString() });

		if (!ingredients) {
			return response.notFound({ error: i18n.t('refusals.household_not_found') });
		}

		return response.json({ markdown: formatInventoryMarkdown(i18n, ingredients) });
	}
}
