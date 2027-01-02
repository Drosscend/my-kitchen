import BaseInertiaMiddleware from '@adonisjs/inertia/inertia_middleware';
import ReceivedInvitationTransformer from '#app/households/transformers/received_invitation_transformer';
import UserTransformer from '#app/identity/transformers/user_transformer';
import InventorySettingsTransformer from '#app/inventory/transformers/inventory_settings_transformer';
import NotificationTransformer from '#app/notifications/transformers/notification_transformer';
import { applicationTexts, publicPageTexts } from '#app/shared/page_texts';
import { publicPageOf } from '#app/shared/public_pages';
import { webPushConfig } from '#config/web_push';
import { today } from '#core/dates';
import { localeOf } from '#core/domain/locale';
import { defaultTimeZone } from '#core/domain/time_zone';
import type { Amount } from '#inventory/domain/amount';
import type { ExpiryKind } from '#inventory/domain/catalog';
import type { Shop } from '#inventory/domain/shop';
import type { RemovedShoppingItem } from '#inventory/domain/shopping_item';
import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';

export default class InertiaMiddleware extends BaseInertiaMiddleware {
	share(ctx: HttpContext) {
		// SAFETY: Adonis may invoke this hook before auth middleware hydrates the context,
		// and the household middleware only runs on the pages of a household.
		const { auth, householdId, inventorySettings, memberHouseholds, receivedInvitations, receivedNotifications } =
			ctx as Partial<HttpContext>;

		const households = memberHouseholds?.map(({ id, name, isOwn }) => ({ id, name, isOwn }));

		const page = publicPageOf(ctx.route?.name);

		return {
			errors: ctx.inertia.always(this.getValidationErrors(ctx)),
			user: ctx.inertia.always(auth?.user ? UserTransformer.transform(auth.user) : undefined),
			household: ctx.inertia.always(households?.find(({ id }) => id === householdId?.toString())),
			inventorySettings: ctx.inertia.always(
				inventorySettings && InventorySettingsTransformer.transform(inventorySettings),
			),
			households: ctx.inertia.always(households),
			invitations: ctx.inertia.always(
				receivedInvitations && ReceivedInvitationTransformer.transform(receivedInvitations),
			),
			receivedNotifications: ctx.inertia.always(
				receivedNotifications && NotificationTransformer.transform(receivedNotifications),
			),
			vapidPublicKey: webPushConfig?.publicKey ?? null,
			today: today(auth?.user?.timeZone ?? defaultTimeZone),
			locale: localeOf(ctx.i18n.locale),
			translations: page
				? publicPageTexts(ctx.i18n, page)
				: ctx.inertia.once(() => applicationTexts(ctx.i18n), { key: `translations.${ctx.i18n.locale}` }),
		};
	}

	flash(ctx: HttpContext) {
		// SAFETY: Adonis may invoke this hook before session middleware hydrates the context.
		const { session } = ctx as Partial<HttpContext>;

		// SAFETY: This application only flashes strings under the `error` and `success` keys,
		// an analytics event under the `event` key, a sign-in that just happened under `hasSignedIn`, the item that just joined the shopping list,
		// or was there already, under the `listed` key, the item that just left it under `unlisted`,
		// the batch that just left the pantry under `removedBatch`, the stored ingredient under `stored`, and the purchases put away under `purchased`, with what they cost once somebody said it.
		return {
			error: session?.flashMessages.get('error') as string | undefined,
			success: session?.flashMessages.get('success') as string | undefined,
			hasSignedIn: session?.flashMessages.get('hasSignedIn') as true | undefined,
			event: session?.flashMessages.get('event') as
				| { name: string; data?: Record<string, string | number | boolean> }
				| undefined,
			listed: session?.flashMessages.get('listed') as
				| { id: string; name: string; ingredientId: string | null; isAdded: boolean }
				| undefined,
			removedBatch: session?.flashMessages.get('removedBatch') as
				| {
						isFinished: boolean;
						ingredientId: string;
						name: string;
						batch: Amount & { expiresOn: string | null; expiryKind?: ExpiryKind };
				  }
				| undefined,
			unlisted: session?.flashMessages.get('unlisted') as
				| (Omit<RemovedShoppingItem, 'createdAt'> & { createdAt: string; isAnswered: boolean })
				| undefined,
			stored: session?.flashMessages.get('stored') as { id: string } | undefined,
			purchased: session?.flashMessages.get('purchased') as
				| { tripId: string; count: number; payment?: { shop: Shop | null; total: number | null } }
				| undefined,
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
