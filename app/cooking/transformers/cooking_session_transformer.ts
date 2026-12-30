import { BaseTransformer } from '@adonisjs/core/transformers';
import type { CookingSession } from '#cooking/domain/cooking_session';

/**
 * The server clock travels with the session, so a device can measure its own drift.
 */
export default class CookingSessionTransformer extends BaseTransformer<CookingSession> {
	toObject() {
		return {
			code: this.resource.code,
			recipe: {
				...this.resource.recipe,
				ingredients: this.resource.recipe.ingredients.map((ingredient) =>
					this.pick(ingredient, ['ref', 'name', 'amount', 'unit']),
				),
			},
			state: { ...this.resource.state, updatedAt: this.resource.updatedAt.getTime() },
			serverNow: Date.now(),
		};
	}
}
