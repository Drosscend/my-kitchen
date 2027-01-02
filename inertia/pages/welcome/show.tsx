import { useHttp, useRouter } from '@adonisjs/inertia/react';
import { Head, router as pages, usePage, useRemember } from '@inertiajs/react';
import { ArrowLeftIcon } from 'lucide-react';
import { useEffect } from 'react';
import { type Data } from '@generated/data';
import { client } from '~/client';
import { SettingsCard, SettingsRow } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { Switch } from '~/components/ui/switch';
import { WelcomeAssistant } from '~/components/welcome_assistant';
import { WelcomeHello } from '~/components/welcome_hello';
import { WelcomeHousehold } from '~/components/welcome_household';
import { WelcomePhone } from '~/components/welcome_phone';
import { type Explanation, EXPLANATIONS, WelcomeReasons } from '~/components/welcome_reasons';
import { PantryScene, PriceScene, RecipeScene, ShoppingScene } from '~/components/welcome_scenes';
import { WelcomeStep } from '~/components/welcome_step';
import { type Catalog } from '~/lib/catalog';
import { trackEvent } from '~/lib/track_event';
import { useTranslate } from '~/lib/translate';
import { useInventorySettings, useUpdateInventorySettings } from '~/lib/use_inventory_settings';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	account: Data.Identity.AccountDetails;
	/**
	 * The own household of the account, or the one a guest joined, which they do not manage.
	 */
	overview: Data.Households.HouseholdOverview;
	invitationLink?: string;
	isThisDeviceNotified: boolean;
	oauthConnections: Data.Identity.OauthConnection[];
	mcpUrl: string;
	sample: Data.Welcome.SampleKitchen;
	catalog: Catalog;
}>;

type Step = 'hello' | 'reasons' | Explanation | 'household' | 'assistant' | 'phone';

function FollowSwitch({ setting, label }: { setting: 'tracksExpiry' | 'tracksPrices'; label: string }) {
	const settings = useInventorySettings();
	const update = useUpdateInventorySettings();

	return (
		<div className="max-w-120">
			<SettingsCard>
				<SettingsRow label={<label htmlFor={setting}>{label}</label>}>
					<Switch
						id={setting}
						checked={settings[setting]}
						onCheckedChange={(isFollowed) => update({ [setting]: isFollowed })}
					/>
				</SettingsRow>
			</SettingsCard>
		</div>
	);
}

function WelcomeExplanation({
	explanation,
	isGuest,
	sample,
	catalog,
}: Pick<PageProps, 'sample' | 'catalog'> & { explanation: Explanation; isGuest: boolean }) {
	const t = useTranslate();
	const { tracksExpiry, tracksPrices } = useInventorySettings();

	switch (explanation) {
		case 'pantry':
			return (
				<WelcomeStep
					title={t(tracksExpiry ? 'welcome.pantry.title' : 'welcome.pantry.undated_title')}
					lead={tracksExpiry ? 'welcome.pantry.lead' : 'welcome.pantry.undated_lead'}
					tips={[
						'welcome.pantry.tip_household',
						'welcome.pantry.tip_typing',
						tracksExpiry ? 'welcome.pantry.tip_frozen' : 'welcome.tip_follow_later',
					]}
					scene={<PantryScene notes={sample.notes} tracksExpiry={tracksExpiry} />}
				>
					{!isGuest && <FollowSwitch setting="tracksExpiry" label={t('households.track_expiry')} />}
				</WelcomeStep>
			);
		case 'shopping':
			return (
				<WelcomeStep
					title={t('welcome.shopping.title')}
					lead="welcome.shopping.lead"
					tips={[
						...(tracksPrices
							? ['welcome.shopping.tip_cheapest', 'welcome.shopping.tip_prices']
							: ['welcome.shopping.tip_receipt']),
						'welcome.shopping.tip_aisles',
					]}
					scene={
						<ShoppingScene items={sample.items} prices={sample.prices} catalog={catalog} tracksPrices={tracksPrices} />
					}
				/>
			);
		case 'recipe':
			return (
				<WelcomeStep
					title={t('welcome.recipe.title')}
					lead="welcome.recipe.lead"
					tips={[
						...(tracksPrices ? ['welcome.recipe.tip_cost'] : []),
						'welcome.recipe.tip_guests',
						'welcome.recipe.tip_assistant',
					]}
					scene={
						<RecipeScene recipe={sample.recipe} ingredients={sample.recipeIngredients} tracksPrices={tracksPrices} />
					}
				/>
			);
		case 'prices':
			return (
				<WelcomeStep
					title={t(tracksPrices ? 'welcome.prices.title' : 'welcome.prices.off_title')}
					lead={tracksPrices ? 'welcome.prices.lead' : 'welcome.prices.off_lead'}
					tips={
						tracksPrices
							? ['welcome.prices.tip_dearest', 'welcome.prices.tip_season', 'welcome.prices.tip_check']
							: ['welcome.tip_follow_later']
					}
					scene={
						tracksPrices && sample.fruitPrices ? (
							<PriceScene name={sample.fruitName} history={sample.fruitPrices} />
						) : (
							<ShoppingScene items={sample.items} prices={[]} catalog={catalog} tracksPrices={false} />
						)
					}
				>
					{!isGuest && <FollowSwitch setting="tracksPrices" label={t('spending.track')} />}
				</WelcomeStep>
			);
	}
}

function focusHeading(shown: HTMLDivElement | null) {
	shown?.querySelector('h1')?.focus({ preventScroll: true });
}

export default function Welcome({
	user,
	account,
	overview,
	invitationLink,
	isThisDeviceNotified,
	oauthConnections,
	mcpUrl,
	sample,
	catalog,
}: PageProps) {
	const t = useTranslate();
	const router = useRouter();
	const finishing = useHttp({ route: 'welcome.finish' });
	const isGuest = !overview.canManage;
	const { url } = usePage();
	const [reasons, setReasons] = useRemember<Explanation[]>([], 'reasons');

	// What would help the most is explained first.
	const explanations = EXPLANATIONS.toSorted((a, b) => Number(reasons.includes(b)) - Number(reasons.includes(a)));

	const steps: Step[] = [
		'hello',
		'reasons',
		...explanations,
		...(isGuest ? [] : ['household' as const]),
		'assistant',
		'phone',
	];

	const step = steps.find((name) => url === client.urlFor('welcome.show', { step: name })) ?? 'hello';
	const index = steps.indexOf(step);
	const explanation = EXPLANATIONS.find((name) => name === step);
	const pantry = { route: 'households.section', routeParams: { section: 'inventory' } } as const;

	function go(to: Step) {
		if (step === 'reasons' && steps.indexOf(to) > index) {
			trackEvent('welcome-reasons', Object.fromEntries(EXPLANATIONS.map((name) => [name, reasons.includes(name)])));
		}

		if (to === 'phone') {
			// The phone connected from there must find the welcome over. The last button tries again after a failure.
			void finishing.submit().catch(() => undefined);
		}

		pages.push({ url: client.urlFor('welcome.show', { step: to }), preserveState: true });
	}

	// A step found again in the history shows what was known when it was left.
	useEffect(() => pages.reload(), []);

	async function leave() {
		await finishing.submit().catch(() => undefined);
		router.visit(pantry);
	}

	if (!user) {
		return null;
	}

	return (
		<>
			<Head title={t('welcome.page')} />
			<main className="mx-auto flex min-h-dvh max-w-280 flex-col px-5 pt-[env(safe-area-inset-top)] md:px-8">
				<div className="flex h-16 shrink-0 items-center justify-between md:h-20">
					<span className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight font-stretch-[88%]">
						<img src="/logo.svg" alt="" className="size-8" />
						Mon Garde-Manger
					</span>
					<Button
						variant="ghost"
						className="-mr-3 text-base text-muted-foreground"
						onClick={() => {
							trackEvent('welcome-skip', { step });
							void leave();
						}}
					>
						{t('welcome.skip')}
					</Button>
				</div>

				<div key={step} ref={focusHeading} className="contents">
					{step === 'hello' && <WelcomeHello user={user} account={account} household={overview} />}
					{step === 'reasons' && <WelcomeReasons firstName={user.name} reasons={reasons} onChange={setReasons} />}
					{explanation && (
						<WelcomeExplanation explanation={explanation} isGuest={isGuest} sample={sample} catalog={catalog} />
					)}
					{step === 'household' && <WelcomeHousehold household={overview} invitationLink={invitationLink} />}
					{step === 'assistant' && <WelcomeAssistant connections={oauthConnections} mcpUrl={mcpUrl} />}
					{step === 'phone' && <WelcomePhone isNotified={isThisDeviceNotified} />}
				</div>

				<div className="-mx-5 mt-6 flex flex-col gap-2 px-5 pt-1 pb-[calc(1rem+env(safe-area-inset-bottom))] max-md:sticky max-md:bottom-0 max-md:bg-background md:flex-row-reverse md:items-center md:justify-between md:pb-6">
					<nav aria-label={t('welcome.steps')} className="flex justify-center">
						{steps.map((name, position) => (
							<button
								key={name}
								type="button"
								aria-label={t('welcome.step', { step: position + 1, count: steps.length })}
								aria-current={name === step ? 'step' : undefined}
								onClick={() => go(name)}
								className="group/step grid h-10 w-8 cursor-pointer place-items-center rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
							>
								<span className="size-2.25 rounded-full bg-input/50 transition-[width] group-aria-[current=step]/step:w-6 group-aria-[current=step]/step:bg-primary" />
							</button>
						))}
					</nav>
					<div className="flex gap-3">
						{index > 0 && (
							<Button
								variant="outline"
								size="lg"
								aria-label={t('welcome.previous')}
								onClick={() => go(steps[index - 1])}
								className="w-12 px-0"
							>
								<ArrowLeftIcon />
							</Button>
						)}
						{step === 'phone' ? (
							<Button size="lg" className="flex-1 md:px-8" onClick={leave}>
								{t('phone.open')}
							</Button>
						) : (
							<Button size="lg" className="flex-1 md:min-w-40" onClick={() => go(steps[index + 1])}>
								{t('welcome.next')}
							</Button>
						)}
					</div>
				</div>
			</main>
		</>
	);
}
