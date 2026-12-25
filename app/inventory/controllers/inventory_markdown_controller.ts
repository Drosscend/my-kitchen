import { inject } from '@adonisjs/core';
import { I18n } from '@adonisjs/i18n';
import { householdErrorMessages } from '#app/households/error_messages';
import { formatInventoryMarkdown } from '#app/inventory/inventory_markdown';
import { InventoryQuery } from '#inventory/queries/inventory_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class InventoryMarkdownController {
	constructor(
		private readonly inventory: InventoryQuery,
		private readonly i18n: I18n,
	) {}

	async execute({ auth, householdId, response }: HttpContext) {
		const ingredients = await this.inventory.execute(auth.getUserOrFail(), { householdId: householdId.toString() });

		if (!ingredients) {
			return response.notFound({ error: householdErrorMessages.household_not_found });
		}

		return response.json({ markdown: formatInventoryMarkdown(this.i18n, ingredients) });
	}
}
