/**
 * The recipes the other members of a household start are the one alert to ask for.
 */
export const DEFAULT_NOTIFICATION_SETTINGS = {
	expiryMail: true,
	expiryPush: true,
	securityPush: true,
	cookingPush: true,
	householdCookingPush: false,
	invitationPush: true,
	householdPush: true,
	announcementPush: true,
};

export type NotificationSettings = typeof DEFAULT_NOTIFICATION_SETTINGS;
