import { BaseTransformer } from '@adonisjs/core/transformers';
import type { InventorySettingsView } from '#inventory/queries/inventory_settings_query';

export default class InventorySettingsTransformer extends BaseTransformer<InventorySettingsView> {
	toObject() {
		return this.pick(this.resource, ['tracksExpiry', 'tracksPrices', 'currency', 'canManage']);
	}
}
