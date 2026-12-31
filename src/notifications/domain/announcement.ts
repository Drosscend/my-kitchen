import type { Locale } from '#core/domain/locale';

export type AnnouncementKind = 'news' | 'information';

/**
 * The only content written in every language at once, with no message of `resources/lang`.
 */
export type AnnouncementTexts = Record<
	Locale,
	{
		title: string;
		summary: string;
		message: string;
		action?: string;
	}
>;

/**
 * The bell opens on the announcement its address names, whatever the page.
 */
export function announcementPath(id: string) {
	return `/inventory#announcement-${id}`;
}
