import { BaseTransformer } from '@adonisjs/core/transformers';
import type { RecipeCostView } from '#recipes/queries/recipe_cost_query';

export default class RecipeCostTransformer extends BaseTransformer<RecipeCostView> {
	toObject() {
		return this.pick(this.resource, ['total', 'perServing', 'currency', 'lines', 'uncounted', 'isPartial']);
	}
}
