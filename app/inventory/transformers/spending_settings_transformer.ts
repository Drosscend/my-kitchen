import { BaseTransformer } from '@adonisjs/core/transformers';
import type { SpendingSettingsView } from '#inventory/queries/spending_settings_query';

export default class SpendingSettingsTransformer extends BaseTransformer<SpendingSettingsView> {
	toObject() {
		return this.pick(this.resource, ['isTracked', 'currency', 'canManage']);
	}
}
