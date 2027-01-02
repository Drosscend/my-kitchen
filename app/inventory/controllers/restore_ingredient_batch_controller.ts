import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { RestoreIngredientBatch } from '#inventory/actions/restore_ingredient_batch';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RestoreIngredientBatchController {
	static readonly validator = RestoreIngredientBatch.validator;

	constructor(private readonly restoreIngredientBatch: RestoreIngredientBatch) {}

	async execute({ request, response, auth, householdId, params }: HttpContext) {
		const result = await this.restoreIngredientBatch.execute(auth.getUserOrFail(), {
			...request.only(['quantity', 'unit', 'container', 'size', 'expiresOn', 'expiryKind', 'reason', 'listedId']),
			householdId: householdId.toString(),
			id: params.id,
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		return response.redirect().toRoute('inventory.index', { household: params.household });
	}
}
