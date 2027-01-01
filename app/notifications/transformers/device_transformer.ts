import { BaseTransformer } from '@adonisjs/core/transformers';
import type { Device } from '#notifications/queries/devices_query';

export default class DeviceTransformer extends BaseTransformer<Device> {
	toObject() {
		return this.pick(this.resource, ['id', 'browser', 'system', 'kind', 'lastUsedOn', 'isCurrent', 'isNotified']);
	}
}
