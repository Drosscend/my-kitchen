import { BaseTransformer } from '@adonisjs/core/transformers';
import type { PlannedRecipeView } from '#recipes/queries/planned_recipes_query';

export default class PlannedRecipeTransformer extends BaseTransformer<PlannedRecipeView> {
	toObject() {
		return this.pick(this.resource, ['id', 'title', 'itemIds', 'toBuyCount']);
	}
}
