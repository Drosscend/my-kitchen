import { BaseTransformer } from '@adonisjs/core/transformers';
import { aisleOf } from '#inventory/domain/aisle';
import type { catalogOptions } from '#inventory/domain/catalog';

export default class CatalogTransformer extends BaseTransformer<ReturnType<typeof catalogOptions>> {
	toObject() {
		return {
			...this.pick(this.resource, ['containers', 'states', 'expiryKinds']),
			categories: this.resource.categories.map(({ value, defaultState }) => ({
				value,
				defaultState,
				aisles: {
					fresh: aisleOf(value, 'fresh'),
					frozen: aisleOf(value, 'frozen'),
					dry: aisleOf(value, 'dry'),
				},
			})),
		};
	}
}
