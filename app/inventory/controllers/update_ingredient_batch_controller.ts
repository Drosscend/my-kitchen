import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { refusalText } from '#app/shared/refusals';
import { UpdateIngredientBatch } from '#inventory/actions/update_ingredient_batch';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateIngredientBatchController {
	static readonly validator = UpdateIngredientBatch.validator;

	constructor(private readonly updateIngredientBatch: UpdateIngredientBatch) {}

	async execute({ request, response, auth, householdId, session, params, i18n }: HttpContext) {
		const result = await this.updateIngredientBatch.execute(auth.getUserOrFail(), {
			...request.only(['quantity', 'unit', 'container', 'size', 'expiresOn', 'expiryKind']),
			householdId: householdId.toString(),
			id: params.id,
			batchId: params.batchId,
		});

		if (!result.ok) {
			if (result.error.type === 'invalid_expiry_date') {
				session.flashInputErrors({ expiresOn: refusalText(i18n, result.error) });
			} else if (result.error.type === 'incompatible_unit') {
				session.flashInputErrors({ quantity: refusalText(i18n, result.error) });
			} else {
				throw new OperationRefused(result.error);
			}
		} else if (result.value.listed) {
			const { id, name, ingredientId } = result.value.listed;
			session.flash('listed', { id, name, ingredientId, isAdded: true });
		}

		return response.redirect().toRoute('inventory.index', { household: params.household });
	}
}
