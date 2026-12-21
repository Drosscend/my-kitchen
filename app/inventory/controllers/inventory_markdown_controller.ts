import { inject } from '@adonisjs/core';
import { formatInventoryMarkdown } from '#app/inventory/inventory_markdown';
import { InventoryQuery } from '#inventory/queries/inventory_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class InventoryMarkdownController {
	constructor(private readonly inventory: InventoryQuery) {}

	async execute({ auth, householdId, inertia, response }: HttpContext) {
		const ingredients = await this.inventory.execute(auth.getUserOrFail(), { householdId: householdId.toString() });

		if (!ingredients) {
			response.status(404);

			return inertia.render('errors/not_found', {});
		}

		return response.type('text/markdown').send(formatInventoryMarkdown(ingredients));
	}
}
