/**
 * What an account that never opened its settings gets. The push settings
 * only apply once the user added a device; the recipes the other members of
 * a household start are the one alert to ask for.
 */
export const DEFAULT_NOTIFICATION_SETTINGS = {
	expiryMail: true,
	expiryPush: true,
	securityPush: true,
	cookingPush: true,
	householdCookingPush: false,
};

export type NotificationSettings = typeof DEFAULT_NOTIFICATION_SETTINGS;
