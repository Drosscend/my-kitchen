import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { RestoreShoppingItem } from '#inventory/actions/restore_shopping_item';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RestoreShoppingItemController {
	static readonly validator = RestoreShoppingItem.validator;

	constructor(private readonly restoreShoppingItem: RestoreShoppingItem) {}

	async execute({ request, response, auth, householdId, session, params }: HttpContext) {
		const result = await this.restoreShoppingItem.execute(auth.getUserOrFail(), {
			...request.only([
				'ingredientId',
				'name',
				'wanted',
				'taken',
				'askedBy',
				'isAnswered',
				'category',
				'state',
				'createdAt',
			]),
			householdId: householdId.toString(),
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		const { item: restored, isRestored } = result.value;
		const { id, name, ingredientId } = restored;
		session.flash('listed', { id, name, ingredientId, isAdded: isRestored });

		return response.redirect().toRoute('shopping.index', { household: params.household });
	}
}
