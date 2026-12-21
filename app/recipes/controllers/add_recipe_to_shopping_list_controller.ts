import { inject } from '@adonisjs/core';
import { recipeErrorMessages } from '#app/recipes/error_messages';
import { AddRecipeToShoppingList } from '#recipes/actions/add_recipe_to_shopping_list';
import type { HttpContext } from '@adonisjs/core/http';

function addedMessage(count: number) {
	if (count > 1) {
		return `${count} articles ajoutés aux courses`;
	}

	if (count === 1) {
		return '1 article ajouté aux courses';
	}

	return 'Tout est déjà dans la liste de courses';
}

@inject()
export default class AddRecipeToShoppingListController {
	static readonly validator = AddRecipeToShoppingList.validator;

	constructor(private readonly addRecipeToShoppingList: AddRecipeToShoppingList) {}

	async execute({ request, response, auth, session, params, householdId }: HttpContext) {
		const result = await this.addRecipeToShoppingList.execute(auth.getUserOrFail(), {
			...request.only(['refs']),
			householdId: householdId.toString(),
			recipeId: params.id,
		});

		if (result.ok) {
			const count = result.value.added.length;
			session.flash('success', addedMessage(count));
			session.flash('event', { name: 'recipe-shopping-add', data: { count } });

			return response.redirect().toRoute('recipes.show', { household: params.household, id: params.id });
		}

		session.flash('error', recipeErrorMessages[result.error.type]);

		return result.error.type === 'ingredients_changed'
			? response.redirect().toRoute('recipes.show', { household: params.household, id: params.id })
			: response.redirect().toRoute('recipes.index', { household: params.household });
	}
}
