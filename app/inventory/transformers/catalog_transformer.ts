import { BaseTransformer } from '@adonisjs/core/transformers';
import type { catalogOptions } from '#inventory/domain/catalog';

export default class CatalogTransformer extends BaseTransformer<ReturnType<typeof catalogOptions>> {
	toObject() {
		return this.pick(this.resource, ['categories', 'containers', 'states', 'expiryKinds']);
	}
}
