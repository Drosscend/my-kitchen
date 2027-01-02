import { usePage } from '@inertiajs/react';
import { AssistantChat } from '~/components/assistant_chat';
import { ConnectorGuide } from '~/components/connector_guide';
import { CookingDevices } from '~/components/cooking_devices';
import { Faq } from '~/components/faq';
import { FridgeCompare } from '~/components/fridge_compare';
import { InventoryScreens } from '~/components/inventory_screens';
import { InvitationLetters } from '~/components/invitation_letters';
import { Point } from '~/components/point';
import { PublicLink } from '~/components/public_link';
import { RecipeScreen } from '~/components/recipe_screen';
import { RichText } from '~/components/rich_text';
import { JsonLd, Seo, type SeoMeta } from '~/components/seo';
import { SignupActions } from '~/components/signup_actions';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{ mcpUrl: string; seo: SeoMeta }>;

export default function Home({ mcpUrl, seo }: PageProps) {
	const t = useTranslate();
	const { locale } = usePage().props;

	return (
		<main className="flex-1">
			<Seo meta={seo} />
			<JsonLd
				data={{
					'@context': 'https://schema.org',
					'@type': 'WebSite',
					'name': 'Mon Garde-Manger',
					'url': seo.canonical,
				}}
			/>
			<JsonLd
				data={{
					'@context': 'https://schema.org',
					'@type': 'WebApplication',
					'name': 'Mon Garde-Manger',
					'url': seo.canonical,
					'description': seo.description,
					'image': seo.image,
					'applicationCategory': 'LifestyleApplication',
					'operatingSystem': 'Web',
					'inLanguage': locale,
					'isAccessibleForFree': true,
					'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR' },
					'author': { '@type': 'Person', 'name': 'Kévin Véronési', 'url': 'https://kevin-dev.com' },
				}}
			/>

			<section className="page-width grid grid-cols-1 items-center gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-2 lg:gap-16 lg:pb-24">
				<div className="flex flex-col gap-6">
					<h1 className="text-5xl leading-[0.98] sm:text-6xl xl:text-7xl">{t('home.title')}</h1>
					<p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">{t('home.lead')}</p>
					<SignupActions location="hero" />
					<ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
						<Point swatch="mustard">{t('home.free')}</Point>
						<Point swatch="tomato">{t('home.no_ads')}</Point>
						<Point swatch="sage">{t('home.europe')}</Point>
						<Point swatch="cornflower">{t('home.shared')}</Point>
					</ul>
				</div>
				<FridgeCompare />
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">{t('home.expiry.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('home.expiry.text')}</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="tomato">
								<RichText id="home.expiry.use_by" />
							</Point>
							<Point swatch="cornflower">
								<RichText id="home.expiry.freeze" />
							</Point>
							<Point swatch="mustard">
								<RichText id="home.expiry.oldest" />
							</Point>
							<Point swatch="sage">
								<RichText
									id="home.expiry.finished"
									values={{
										shopping: (chunks) => (
											<PublicLink page="features.shopping" className="font-medium text-primary hover:underline">
												{chunks}
											</PublicLink>
										),
									}}
								/>
							</Point>
						</ul>
						<PublicLink page="features.expiry" className="w-fit font-semibold text-primary hover:underline">
							{t('home.expiry.more')}
						</PublicLink>
					</div>
					<InventoryScreens />
				</div>
			</section>

			<section className="page-width grid grid-cols-1 items-center gap-12 py-16 sm:py-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
				<RecipeScreen className="max-lg:order-last" />
				<div className="flex flex-col gap-5">
					<h2 className="text-4xl sm:text-5xl">{t('home.recipes.title')}</h2>
					<p className="text-lg text-muted-foreground">{t('home.recipes.text')}</p>
					<ul className="flex flex-col gap-3.5">
						<Point swatch="tomato">
							<RichText id="home.recipes.assistant" />
						</Point>
						<Point swatch="mustard">
							<RichText id="home.recipes.copy" />
						</Point>
					</ul>
					<PublicLink page="features.recipes" className="w-fit font-semibold text-primary hover:underline">
						{t('home.recipes.more')}
					</PublicLink>
				</div>
			</section>

			<section className="border-y bg-card ruled py-16 sm:py-24">
				<div className="page-width flex flex-col gap-10 sm:gap-14">
					<div className="flex max-w-2xl flex-col gap-4">
						<h2 className="text-4xl sm:text-5xl">{t('home.cooking.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('home.cooking.text')}</p>
					</div>
					<CookingDevices />
				</div>
			</section>

			<section className="page-width grid grid-cols-1 items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
				<div className="flex flex-col gap-5">
					<h2 className="text-4xl sm:text-5xl">{t('home.household.title')}</h2>
					<p className="text-lg text-muted-foreground">{t('home.household.text')}</p>
					<ul className="flex flex-col gap-3.5">
						<Point swatch="cornflower">
							<RichText id="home.household.shopping" />
						</Point>
						<Point swatch="mustard">
							<RichText id="home.household.alert" />
						</Point>
						<Point swatch="sage">
							<RichText id="home.household.own" />
						</Point>
					</ul>
					<PublicLink page="features.sharing" className="w-fit font-semibold text-primary hover:underline">
						{t('home.household.more')}
					</PublicLink>
				</div>
				<InvitationLetters />
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">{t('home.prices.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('home.prices.text')}</p>
						<PublicLink page="features.prices" className="w-fit font-semibold text-primary hover:underline">
							{t('home.prices.more')}
						</PublicLink>
					</div>
					<div className="flex justify-center gap-4 sm:gap-6">
						<img
							src={`/landing/${locale}/price-history.webp`}
							width={780}
							height={1560}
							loading="lazy"
							alt={t('home.prices.history_alt')}
							className="h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
						/>
						<img
							src={`/landing/${locale}/spending-mobile.webp`}
							width={780}
							height={1560}
							loading="lazy"
							alt={t('home.prices.spending_alt')}
							className="mt-10 h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
						/>
					</div>
				</div>
			</section>

			<section className="py-16 sm:py-24">
				<div className="page-width flex flex-col gap-16 sm:gap-20">
					<div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
						<AssistantChat assistant="Claude" />
						<div className="flex flex-col gap-5 lg:sticky lg:top-8">
							<h2 className="text-4xl sm:text-5xl">{t('home.assistant.title')}</h2>
							<p className="text-lg text-muted-foreground">{t('home.assistant.text')}</p>
							<ul className="flex flex-col gap-3.5">
								<Point swatch="mustard">
									<RichText id="home.assistant.groceries" />
								</Point>
								<Point swatch="tomato">
									<RichText id="home.assistant.dinner" />
								</Point>
								<Point swatch="sage">
									<RichText id="home.assistant.before" />
								</Point>
								<Point swatch="cornflower">{t('home.assistant.revoke')}</Point>
							</ul>
							<PublicLink page="features.assistant" className="w-fit font-semibold text-primary hover:underline">
								{t('home.assistant.more')}
							</PublicLink>
						</div>
					</div>

					<div className="flex flex-col gap-8">
						<h2 className="text-4xl sm:text-5xl">{t('marketing.connect_title')}</h2>
						<ConnectorGuide mcpUrl={mcpUrl} />
					</div>
				</div>
			</section>

			<section className="border-y bg-card py-16 sm:py-20">
				<div className="page-width grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
					<h2 className="text-4xl sm:text-5xl">{t('home.promises.title')}</h2>
					<dl className="divide-y border-y">
						{[
							[t('home.promises.price'), t('home.promises.price_value')],
							[t('home.promises.ads'), t('home.promises.ads_value')],
							[t('home.promises.hosting'), t('home.promises.hosting_value')],
							[t('home.promises.data'), t('home.promises.data_value')],
							[t('home.promises.guests'), t('home.promises.guests_value')],
						].map(([term, value]) => (
							<div key={term} className="flex justify-between gap-6 py-3.5">
								<dt className="font-semibold">{term}</dt>
								<dd className="text-right text-muted-foreground">{value}</dd>
							</div>
						))}
					</dl>
				</div>
			</section>

			<Faq />

			<section className="page-width flex flex-col items-start gap-6 border-t py-20 sm:py-28">
				<h2 className="max-w-3xl text-5xl leading-[0.98] sm:text-7xl">{t('marketing.start_fridge')}</h2>
				<SignupActions location="footer" />
			</section>
		</main>
	);
}
