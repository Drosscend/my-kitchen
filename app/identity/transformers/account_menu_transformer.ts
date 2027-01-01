import { BaseTransformer } from '@adonisjs/core/transformers';
import type { User } from '#identity/domain/user';
import type { OAuthConnectionView } from '#identity/queries/oauth_connections_query';
import type { Device } from '#notifications/queries/devices_query';

interface AccountMenuSources {
	user: User;
	devices: Device[];
	connections: OAuthConnectionView[];
	/**
	 * Null when no receipt can be read.
	 */
	receiptUsage: { count: number; limit: number } | null;
}

export default class AccountMenuTransformer extends BaseTransformer<AccountMenuSources> {
	toObject() {
		const { user, devices, connections, receiptUsage } = this.resource;

		return {
			name: user.name,
			email: user.email,
			locale: user.locale,
			deviceCount: devices.length,
			notifiedDeviceCount: devices.filter((device) => device.isNotified).length,
			assistantCount: connections.length,
			receiptUsage,
		};
	}
}
