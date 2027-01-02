import { Link, useHttp, useRouter } from '@adonisjs/inertia/react';
import { HttpNetworkError, type GlobalEvent } from '@inertiajs/core';
import { router as events, usePage } from '@inertiajs/react';
import { BookOpenIcon, CircleUserRoundIcon, type LucideIcon, ShelvingUnitIcon, ShoppingBasketIcon } from 'lucide-react';
import { type ReactElement, useEffect, useEffectEvent } from 'react';
import { type Data } from '@generated/data';
import { client } from '~/client';
import { Avatar } from '~/components/avatar';
import { FlightsProvider } from '~/components/flights';
import { HouseholdMenu } from '~/components/household_menu';
import { LanguageMenu } from '~/components/language_menu';
import { MotionProvider } from '~/components/motion_provider';
import { NotificationBell } from '~/components/notification_bell';
import { OfflineBand } from '~/components/offline_band';
import { PublicLink } from '~/components/public_link';
import { type SeoMeta } from '~/components/seo';
import { Button } from '~/components/ui/button';
import { Toaster, toast } from '~/components/ui/toast';
import { useQuantityFormat } from '~/lib/quantities';
import { type Swatch } from '~/lib/swatch';
import { trackEvent } from '~/lib/track_event';
import { useTranslate } from '~/lib/translate';
import { stockToastId } from '~/lib/use_ingredient_actions';
import { heldSubscription } from '~/lib/use_push_subscription';

const SECTIONS: {
	section: 'inventory' | 'shopping' | 'recipes' | 'account';
	icon: LucideIcon;
	swatch: Swatch;
}[] = [
	{
		section: 'inventory',
		icon: ShelvingUnitIcon,
		swatch: 'mustard',
	},
	{
		section: 'shopping',
		icon: ShoppingBasketIcon,
		swatch: 'cornflower',
	},
	{
		section: 'recipes',
		icon: BookOpenIcon,
		swatch: 'tomato',
	},
	{
		section: 'account',
		icon: CircleUserRoundIcon,
		swatch: 'sage',
	},
];

type RemovedBatch = NonNullable<Data.FlashMessages['removedBatch']>;

function sectionUrl(section: (typeof SECTIONS)[number]['section'], household?: { id: string }) {
	if (section === 'account') {
		return client.urlFor('account.show');
	}

	return household
		? client.urlFor(`${section}.index`, { household: household.id })
		: client.urlFor('households.section', { section });
}

function isInSection(url: string, href: string) {
	return `${url.split('?')[0]}/`.startsWith(`${href}/`);
}

/**
 * The label of the open section, which slides from one tab to the other.
 */
function SectionTag({ index }: { index: number }) {
	if (index === -1) {
		return null;
	}

	return (
		<span
			aria-hidden
			data-swatch={SECTIONS[index].swatch}
			style={{ translate: `${index * 100}%` }}
			className="absolute top-0 left-0 -z-10 h-10.5 w-1/4 transition-[translate] duration-300 ease-settle motion-reduce:transition-none max-md:-top-2 max-md:h-18 max-md:px-2 max-md:pb-1.5"
		>
			<span className="block h-full rounded-t-lg bg-(--swatch) shadow-[inset_0_-1px_0_rgb(41_35_30/0.15)] transition-colors duration-300 ease-settle max-md:rounded-t-xl max-md:rounded-b-md max-md:shadow-[0_-2px_6px_-3px_rgb(41_35_30/0.3)]" />
		</span>
	);
}

export default function Layout({ children }: { children: ReactElement }) {
	const t = useTranslate();
	const { url, component, flash, props } = usePage<{ seo?: SeoMeta }>();
	const router = useRouter();
	const quantities = useQuantityFormat();
	const resuming = useHttp({ route: 'account.push_devices.resume' });
	const { household } = props;
	const currentSection = SECTIONS.findIndex(({ section }) => isInSection(url, sectionUrl(section, household)));
	// The welcome fills the screen, and shows by itself what each gesture changed.
	const isWelcome = component === 'welcome/show';
	// Nothing opens before the address is confirmed.
	const hasMenu = props.user !== undefined && component !== 'auth/verify_email';
	const isOnShoppingList = isInSection(url, sectionUrl('shopping', household));

	useEffect(() => {
		toast.dismiss();
	}, [url]);

	useEffect(() => {
		document.documentElement.lang = props.locale;
	}, [props.locale]);

	function putBack(householdId: string, { ingredientId, batch }: RemovedBatch, listedId?: string) {
		router.visit(
			{ route: 'inventory.batches.restore', routeParams: { household: householdId, id: ingredientId } },
			{ data: { ...batch, reason: 'undo', listedId }, preserveScroll: true, preserveState: true },
		);
	}

	async function resumeNotifications() {
		const subscription = await heldSubscription();

		if (subscription) {
			resuming.transform(() => subscription);
			await resuming.submit();
		}
	}

	const announceUnreachable = useEffectEvent((event: GlobalEvent<'networkError'>) => {
		// A page that fails to open fires this event too.
		if (event.detail.error instanceof HttpNetworkError) {
			event.preventDefault();
			toast.error(t('layout.unreachable'));
		}
	});

	useEffect(() => events.on('networkError', announceUnreachable), []);

	const announce = useEffectEvent(() => {
		if (flash.hasSignedIn) {
			// Without an answer, the account page still offers to turn them on.
			resumeNotifications().catch(() => undefined);
		}

		if (flash.error) {
			toast.error(flash.error);
		}

		if (flash.success && !isWelcome) {
			toast.success(flash.success);
		}

		if (flash.removedBatch && household) {
			const { removedBatch, listed } = flash;
			const names = { name: removedBatch.name, amount: quantities.short(removedBatch.batch) };
			const outcome = removedBatch.isFinished ? 'finished' : 'removed';

			toast.success(t(listed ? `inventory.lot.${outcome}_and_listed` : `inventory.lot.${outcome}`, names), {
				id: stockToastId(removedBatch.ingredientId),
				duration: 6000,
				action: {
					label: t('common.undo'),
					onAction: () => putBack(household.id, removedBatch, listed?.id),
				},
			});
		} else if (flash.listed && household && !(isOnShoppingList && flash.listed.isAdded)) {
			const { id, name, ingredientId, isAdded } = flash.listed;
			toast.success(t(isAdded ? 'shopping.added_to_list' : 'shopping.already_listed', { name }), {
				id: ingredientId ? stockToastId(ingredientId) : undefined,
				duration: 6000,
				action: isAdded
					? {
							label: t('common.undo'),
							onAction: () =>
								router.delete(
									{ route: 'shopping.destroy', routeParams: { household: household.id, id } },
									{ preserveScroll: true, preserveState: true },
								),
						}
					: undefined,
			});
		}

		if (flash.unlisted && household && isOnShoppingList) {
			const removed = flash.unlisted;
			toast(t('shopping.removed_from_list', { name: removed.name }), {
				duration: 6000,
				action: {
					label: t('common.undo'),
					onAction: () =>
						router.visit(
							{ route: 'shopping.restore', routeParams: { household: household.id } },
							{
								data: {
									...removed,
									wanted: removed.wanted && { ...removed.wanted },
									taken: removed.taken && { ...removed.taken },
								},
								preserveScroll: true,
								preserveState: true,
							},
						),
				},
			});
		}

		if (flash.event) {
			trackEvent(flash.event.name, flash.event.data);
		}
	});

	useEffect(() => announce(), [flash]);

	const layout = isWelcome ? (
		<>
			{children}
			<Toaster />
		</>
	) : (
		<div className="group/layout flex min-h-dvh flex-col has-data-offline-band:[--band-height:calc(1.75rem+env(safe-area-inset-top))]">
			<OfflineBand />
			<header className="border-b bg-card pt-[env(safe-area-inset-top)] group-has-data-offline-band/layout:pt-0">
				<div className="page-width flex h-14 items-center justify-between gap-3 sm:gap-6 md:h-15">
					<div className="flex min-w-0 items-center gap-3">
						<PublicLink
							page="home"
							className="flex shrink-0 items-center gap-2.5 text-lg font-extrabold tracking-tight font-stretch-[88%]"
						>
							<img src="/logo.svg" alt="" className="size-8" />
							<span
								className="max-sm:data-switcher:sr-only md:max-lg:data-switcher:sr-only"
								data-switcher={household ? '' : undefined}
							>
								Mon Garde-Manger
							</span>
						</PublicLink>
						<HouseholdMenu />
					</div>

					{hasMenu && (
						<nav
							aria-label={t('layout.navigation')}
							className="relative isolate ml-auto hidden auto-cols-fr grid-flow-col self-end md:grid"
						>
							<SectionTag index={currentSection} />
							{SECTIONS.map(({ section, swatch }) => {
								const href = sectionUrl(section, household);

								return (
									<Link
										key={section}
										href={href}
										aria-current={isInSection(url, href) ? 'page' : undefined}
										data-landing={section}
										data-swatch={swatch}
										className="relative -mb-px flex h-10.5 items-center justify-center rounded-t-lg px-3 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors before:absolute before:inset-x-2 before:top-0 before:h-1 before:rounded-b-sm before:bg-(--swatch) hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:before:hidden lg:px-4.5"
									>
										{t(`layout.sections.${section}`)}
									</Link>
								);
							})}
						</nav>
					)}
					{!props.user && (
						<div className="flex items-center gap-2">
							{props.seo && (
								<div className="max-sm:hidden">
									<LanguageMenu current={props.locale} alternates={props.seo.alternates} />
								</div>
							)}
							<Button variant="ghost" className="max-sm:hidden" render={<Link route="session.create" />}>
								{t('common.sign_in')}
							</Button>
							<Button
								render={<Link route="new_account.create" />}
								onClick={() => trackEvent('signup-click', { location: 'header' })}
							>
								{t('common.sign_up')}
							</Button>
						</div>
					)}
					{props.receivedNotifications && <NotificationBell notifications={props.receivedNotifications} />}
				</div>
			</header>

			<div className="flex flex-1 flex-col">{children}</div>

			<footer
				data-tabs={hasMenu ? '' : undefined}
				className="border-t py-5 data-tabs:max-md:pb-[calc(5.25rem+env(safe-area-inset-bottom))]"
			>
				<div className="page-width flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
					<span>
						© {props.today.slice(0, 4)}{' '}
						<a href="https://kevin-dev.com" className="hover:text-foreground hover:underline">
							Kévin Véronési
						</a>
					</span>
					<PublicLink page="legal.show" className="hover:text-foreground hover:underline">
						{t('layout.legal')}
					</PublicLink>
					<PublicLink page="legal.show" hash="#conditions" className="hover:text-foreground hover:underline">
						{t('layout.terms')}
					</PublicLink>
					<PublicLink page="legal.show" hash="#confidentialite" className="hover:text-foreground hover:underline">
						{t('layout.privacy')}
					</PublicLink>
					{!props.user && (
						<>
							<PublicLink page="features.recipes" className="hover:text-foreground hover:underline">
								{t('layout.recipes')}
							</PublicLink>
							<PublicLink page="features.expiry" className="hover:text-foreground hover:underline">
								{t('layout.expiry')}
							</PublicLink>
							<PublicLink page="features.shopping" className="hover:text-foreground hover:underline">
								{t('layout.shopping')}
							</PublicLink>
							<PublicLink page="features.prices" className="hover:text-foreground hover:underline">
								{t('layout.prices')}
							</PublicLink>
							<PublicLink page="features.sharing" className="hover:text-foreground hover:underline">
								{t('layout.sharing')}
							</PublicLink>
							<PublicLink page="features.assistant" className="hover:text-foreground hover:underline">
								{t('layout.assistant')}
							</PublicLink>
						</>
					)}
				</div>
				{props.seo && (
					<nav
						aria-label={t('layout.language')}
						className="page-width mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground"
					>
						{props.seo.alternates.map(({ locale, name, url: address }) => (
							<a
								key={locale}
								href={new URL(address).pathname}
								hrefLang={locale}
								lang={locale}
								aria-current={locale === props.locale ? 'page' : undefined}
								className="hover:text-foreground hover:underline aria-[current=page]:text-foreground"
							>
								{name}
							</a>
						))}
					</nav>
				)}
			</footer>

			{hasMenu && (
				<nav
					aria-label={t('layout.navigation')}
					className="fixed inset-x-0 bottom-0 isolate z-40 grid grid-cols-4 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
				>
					<SectionTag index={currentSection} />
					{SECTIONS.map(({ section, icon: Icon, swatch }) => {
						const href = sectionUrl(section, household);
						const isCurrent = isInSection(url, href);

						return (
							<Link
								key={section}
								href={href}
								aria-current={isCurrent ? 'page' : undefined}
								data-landing={section}
								data-swatch={swatch}
								className="relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold text-muted-foreground font-stretch-85% before:absolute before:top-0 before:left-1/2 before:h-1 before:w-8 before:-translate-x-1/2 before:rounded-b-sm before:bg-(--swatch) aria-[current=page]:text-foreground aria-[current=page]:before:hidden"
							>
								{section === 'account' && props.user ? (
									<Avatar name={props.user.avatar} className="-my-0.5 size-6" />
								) : (
									<Icon className="size-5" strokeWidth={isCurrent ? 2.25 : 1.75} />
								)}
								{t(`layout.sections.${section}`)}
							</Link>
						);
					})}
				</nav>
			)}

			<Toaster />
		</div>
	);

	return props.seo ? (
		layout
	) : (
		<MotionProvider>
			<FlightsProvider>{layout}</FlightsProvider>
		</MotionProvider>
	);
}
