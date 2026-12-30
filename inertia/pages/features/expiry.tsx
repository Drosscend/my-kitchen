import { FridgeCompare } from '~/components/fridge_compare';
import { InventoryScreens } from '~/components/inventory_screens';
import { Point } from '~/components/point';
import { PublicLink } from '~/components/public_link';
import { RichText } from '~/components/rich_text';
import { Seo, type SeoMeta } from '~/components/seo';
import { SignupActions } from '~/components/signup_actions';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

export default function ExpiryDates({ seo }: InertiaProps<{ seo: SeoMeta }>) {
	const t = useTranslate();

	return (
		<main className="flex-1">
			<Seo meta={seo} />

			<section className="page-width grid grid-cols-1 items-center gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-2 lg:gap-16 lg:pb-24">
				<div className="flex flex-col gap-6">
					<h1 className="text-5xl leading-[0.98] sm:text-6xl">{t('feature_expiry.title')}</h1>
					<p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">{t('feature_expiry.lead')}</p>
					<SignupActions location="hero" />
				</div>
				<FridgeCompare />
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">{t('feature_expiry.kinds.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('feature_expiry.kinds.text')}</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="tomato">
								<RichText id="feature_expiry.kinds.fresh" />
							</Point>
							<Point swatch="mustard">
								<RichText id="feature_expiry.kinds.dry" />
							</Point>
							<Point swatch="sage">
								<RichText id="feature_expiry.kinds.days" />
							</Point>
						</ul>
					</div>
					<InventoryScreens />
				</div>
			</section>

			<section className="page-width grid grid-cols-1 gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
				<div className="flex flex-col gap-5">
					<h2 className="text-4xl sm:text-5xl">{t('feature_expiry.lots.title')}</h2>
					<p className="text-lg text-muted-foreground">{t('feature_expiry.lots.text')}</p>
					<ul className="flex flex-col gap-3.5">
						<Point swatch="cornflower">
							<RichText id="feature_expiry.lots.freeze" />
						</Point>
						<Point swatch="cinnamon">
							<RichText
								id="feature_expiry.lots.threshold"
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
				</div>
				<div className="flex flex-col gap-5">
					<h2 className="text-4xl sm:text-5xl">{t('feature_expiry.digest.title')}</h2>
					<p className="text-lg text-muted-foreground">{t('feature_expiry.digest.text')}</p>
					<ul className="flex flex-col gap-3.5">
						<Point swatch="mustard">
							<RichText id="feature_expiry.digest.off" />
						</Point>
						<Point swatch="cinnamon">
							<RichText id="feature_expiry.digest.untracked" />
						</Point>
						<Point swatch="sage">
							<RichText
								id="feature_expiry.digest.household"
								values={{
									sharing: (chunks) => (
										<PublicLink page="features.sharing" className="font-medium text-primary hover:underline">
											{chunks}
										</PublicLink>
									),
								}}
							/>
						</Point>
						<Point swatch="cornflower">
							<RichText id="feature_expiry.digest.iphone" />
						</Point>
					</ul>
				</div>
			</section>

			<section className="border-y bg-card py-16 sm:py-20">
				<div className="page-width flex max-w-3xl flex-col gap-5">
					<h2 className="text-4xl sm:text-5xl">{t('feature_expiry.recipe.title')}</h2>
					<p className="text-lg text-muted-foreground">
						<RichText
							id="feature_expiry.recipe.text"
							values={{
								recipes: (chunks) => (
									<PublicLink page="features.recipes" className="font-medium text-primary hover:underline">
										{chunks}
									</PublicLink>
								),
							}}
						/>
					</p>
					<PublicLink page="features.assistant" className="w-fit font-semibold text-primary hover:underline">
						{t('marketing.connect_link')}
					</PublicLink>
				</div>
			</section>

			<section className="page-width flex flex-col items-start gap-6 py-20 sm:py-28">
				<h2 className="max-w-3xl text-5xl leading-[0.98] sm:text-7xl">{t('marketing.start_fridge')}</h2>
				<SignupActions location="footer" />
			</section>
		</main>
	);
}
