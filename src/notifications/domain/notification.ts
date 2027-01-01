import { Identifier } from '#core/domain/identifier';
import type { Device } from '#identity/domain/device';
import type { ExpiryDigest } from '#notifications/domain/expiry_alert';

export const NOTIFICATION_RETENTION_DAYS = 30;

export class NotificationIdentifier extends Identifier<'NotificationIdentifier'> {}

/**
 * Facts only: the words are chosen when it is read, in the language its reader has then.
 */
export type NotificationContent =
	| ({ type: 'expiry_digest' } & ExpiryDigest)
	| { type: 'household_cooking'; recipeTitle: string; memberName: string; code: string }
	| { type: 'member_joined' | 'member_left'; memberName: string; household: { id: string; name: string } }
	| { type: 'membership_ended'; householdName: string }
	| { type: 'password_changed' | 'google_linked' | 'google_unlinked' }
	| { type: 'email_changed'; email: string }
	| { type: 'application_connected'; client: string }
	| ({ type: 'phone_signed_in' } & Device);
