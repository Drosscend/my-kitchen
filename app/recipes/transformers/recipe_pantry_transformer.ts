import { BaseTransformer } from '@adonisjs/core/transformers';
import type { RecipePantryView } from '#recipes/queries/recipe_pantry_query';

export default class RecipePantryTransformer extends BaseTransformer<RecipePantryView> {
	toObject() {
		return this.pick(this.resource, [
			'ref',
			'name',
			'amount',
			'unit',
			'used',
			'product',
			'isSuggested',
			'isMeasured',
			'isInStock',
			'isListed',
		]);
	}
}
