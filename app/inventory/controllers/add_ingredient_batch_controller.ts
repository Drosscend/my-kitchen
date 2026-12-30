import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { refusalText } from '#app/shared/refusals';
import { AddIngredientBatch } from '#inventory/actions/add_ingredient_batch';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AddIngredientBatchController {
	static readonly validator = AddIngredientBatch.validator;

	constructor(private readonly addIngredientBatch: AddIngredientBatch) {}

	async execute({ request, response, auth, householdId, session, params, i18n }: HttpContext) {
		const result = await this.addIngredientBatch.execute(auth.getUserOrFail(), {
			...request.only(['quantity', 'unit', 'container', 'size', 'expiresOn', 'expiryKind']),
			householdId: householdId.toString(),
			id: params.id,
		});

		if (!result.ok) {
			if (result.error.type === 'invalid_expiry_date' || result.error.type === 'missing_expiry_date') {
				session.flashInputErrors({ expiresOn: refusalText(i18n, result.error) });
			} else if (result.error.type === 'incompatible_unit') {
				session.flashInputErrors({ quantity: refusalText(i18n, result.error) });
			} else {
				throw new OperationRefused(result.error);
			}
		}

		return response.redirect().toRoute('inventory.index', { household: params.household });
	}
}
