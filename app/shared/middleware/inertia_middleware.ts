import i18nManager from '@adonisjs/i18n/services/main';
import BaseInertiaMiddleware from '@adonisjs/inertia/inertia_middleware';
import ReceivedInvitationTransformer from '#app/households/transformers/received_invitation_transformer';
import UserTransformer from '#app/identity/transformers/user_transformer';
import { today } from '#core/dates';
import type { RemovedShoppingItem } from '#inventory/domain/shopping_item';
import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';
import type { I18n } from '@adonisjs/i18n';

/**
 * The pages search engines read carry these texts in their HTML: those only the server writes stay out of it.
 */
function pageTexts(i18n: I18n) {
	return Object.fromEntries(
		Object.entries(i18n.localeTranslations).filter(([identifier]) => !/^(defaults|emails|push)\./.test(identifier)),
	);
}

export default class InertiaMiddleware extends BaseInertiaMiddleware {
	share(ctx: HttpContext) {
		// SAFETY: Adonis may invoke this hook before auth middleware hydrates the context,
		// and the household middleware only runs on the pages of a household.
		const { auth, householdId, memberHouseholds, receivedInvitations } = ctx as Partial<HttpContext>;
		const i18n = i18nManager.locale(i18nManager.defaultLocale);
		const households = memberHouseholds?.map(({ id, name, isOwn }) => ({ id, name, isOwn }));

		return {
			errors: ctx.inertia.always(this.getValidationErrors(ctx)),
			user: ctx.inertia.always(auth?.user ? UserTransformer.transform(auth.user) : undefined),
			household: ctx.inertia.always(households?.find(({ id }) => id === householdId?.toString())),
			households: ctx.inertia.always(households),
			invitations: ctx.inertia.always(
				receivedInvitations && ReceivedInvitationTransformer.transform(receivedInvitations),
			),
			today: today(),
			locale: i18n.locale,
			translations: ctx.inertia.once(() => pageTexts(i18n), { key: `translations.${i18n.locale}` }),
		};
	}

	flash(ctx: HttpContext) {
		// SAFETY: Adonis may invoke this hook before session middleware hydrates the context.
		const { session } = ctx as Partial<HttpContext>;

		// SAFETY: This application only flashes strings under the `error` and `success` keys,
		// an analytics event under the `event` key, the item that just joined the shopping list,
		// or was there already, under the `listed` key, the item that just left it under `unlisted`,
		// and the stored ingredient under `stored`.
		return {
			error: session?.flashMessages.get('error') as string | undefined,
			success: session?.flashMessages.get('success') as string | undefined,
			event: session?.flashMessages.get('event') as
				| { name: string; data?: Record<string, string | number | boolean> }
				| undefined,
			listed: session?.flashMessages.get('listed') as { id: string; name: string; isAdded: boolean } | undefined,
			unlisted: session?.flashMessages.get('unlisted') as
				| (Omit<RemovedShoppingItem, 'createdAt'> & { createdAt: string })
				| undefined,
			stored: session?.flashMessages.get('stored') as { id: string } | undefined,
		};
	}

	async handle(ctx: HttpContext, next: NextFn) {
		await this.init(ctx);

		const output = await next();
		this.dispose(ctx);

		return output;
	}
}

declare module '@adonisjs/inertia/types' {
	type MiddlewareSharedProps = InferSharedProps<InertiaMiddleware>;

	export interface SharedProps extends MiddlewareSharedProps {}
}
