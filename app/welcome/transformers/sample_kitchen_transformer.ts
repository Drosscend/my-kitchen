import { BaseTransformer } from '@adonisjs/core/transformers';
import PriceHistoryTransformer from '#app/inventory/transformers/price_history_transformer';
import ShoppingItemTransformer from '#app/inventory/transformers/shopping_item_transformer';
import RecipePantryTransformer from '#app/recipes/transformers/recipe_pantry_transformer';
import type { sampleKitchen } from '#app/welcome/sample_kitchen';

export default class SampleKitchenTransformer extends BaseTransformer<ReturnType<typeof sampleKitchen>> {
	toObject() {
		const { items, fruit, recipe } = this.resource;

		return {
			...this.pick(this.resource, ['notes', 'prices']),
			items: ShoppingItemTransformer.transform(items),
			fruitName: fruit.name,
			fruitPrices: PriceHistoryTransformer.transform(fruit.history),
			recipe: this.pick(recipe, ['title', 'servingCents', 'currency']),
			recipeIngredients: RecipePantryTransformer.transform(recipe.ingredients),
		};
	}
}
