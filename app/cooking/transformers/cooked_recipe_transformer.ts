import { BaseTransformer } from '@adonisjs/core/transformers';
import RecipePantryTransformer from '#app/recipes/transformers/recipe_pantry_transformer';
import type { CookedRecipeView } from '#cooking/queries/cooked_recipe_query';

export default class CookedRecipeTransformer extends BaseTransformer<CookedRecipeView> {
	toObject() {
		return {
			baseServings: this.resource.baseServings,
			ingredients: RecipePantryTransformer.transform(this.resource.ingredients),
			tracksExpiry: this.resource.tracksExpiry,
		};
	}
}
