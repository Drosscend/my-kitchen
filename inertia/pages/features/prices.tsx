import { usePage } from '@inertiajs/react';
import { Point } from '~/components/point';
import { PublicLink } from '~/components/public_link';
import { RichText } from '~/components/rich_text';
import { Seo, type SeoMeta } from '~/components/seo';
import { SignupActions } from '~/components/signup_actions';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

export default function PriceTracker({ seo }: InertiaProps<{ seo: SeoMeta }>) {
	const t = useTranslate();
	const { locale } = usePage().props;

	return (
		<main className="flex-1">
			<Seo meta={seo} />

			<section className="page-width grid grid-cols-1 items-center gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-2 lg:gap-16 lg:pb-24">
				<div className="flex flex-col gap-6">
					<h1 className="text-5xl leading-[0.98] sm:text-6xl">{t('feature_prices.title')}</h1>
					<p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">{t('feature_prices.lead')}</p>
					<SignupActions location="hero" />
				</div>
				<div className="flex justify-center gap-4 sm:gap-6">
					<img
						src={`/landing/${locale}/receipt-check.webp`}
						width={780}
						height={1560}
						alt={t('feature_prices.scan.alt')}
						className="h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
					/>
					<img
						src={`/landing/${locale}/price-history.webp`}
						width={780}
						height={1560}
						alt={t('feature_prices.history.alt')}
						className="mt-10 h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
					/>
				</div>
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">{t('feature_prices.scan.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('feature_prices.scan.text')}</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="mustard">
								<RichText id="feature_prices.scan.check" />
							</Point>
							<Point swatch="sage">
								<RichText
									id="feature_prices.scan.pantry"
									values={{
										shopping: (chunks) => (
											<PublicLink page="features.shopping" className="font-medium text-primary hover:underline">
												{chunks}
											</PublicLink>
										),
									}}
								/>
							</Point>
							<Point swatch="cornflower">
								<RichText id="feature_prices.scan.old" />
							</Point>
						</ul>
					</div>
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">{t('feature_prices.history.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('feature_prices.history.text')}</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="sage">
								<RichText id="feature_prices.history.shops" />
							</Point>
							<Point swatch="mustard">
								<RichText id="feature_prices.history.usual" />
							</Point>
							<Point swatch="cornflower">
								<RichText id="feature_prices.history.season" />
							</Point>
							<Point swatch="tomato">
								<RichText id="feature_prices.history.rise" />
							</Point>
						</ul>
					</div>
				</div>
			</section>

			<section className="page-width grid grid-cols-1 items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
				<div className="flex justify-center gap-4 max-lg:order-last sm:gap-6">
					<img
						src={`/landing/${locale}/spending-mobile.webp`}
						width={780}
						height={1560}
						loading="lazy"
						alt={t('feature_prices.month.alt')}
						className="h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
					/>
					<img
						src={`/landing/${locale}/spending-year.webp`}
						width={780}
						height={1560}
						loading="lazy"
						alt={t('feature_prices.year.alt')}
						className="mt-10 h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
					/>
				</div>
				<div className="flex flex-col gap-12">
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">{t('feature_prices.month.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('feature_prices.month.text')}</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="cornflower">
								<RichText id="feature_prices.month.products" />
							</Point>
							<Point swatch="mustard">
								<RichText
									id="feature_prices.month.household"
									values={{
										sharing: (chunks) => (
											<PublicLink page="features.sharing" className="font-medium text-primary hover:underline">
												{chunks}
											</PublicLink>
										),
									}}
								/>
							</Point>
						</ul>
					</div>
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">{t('feature_prices.year.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('feature_prices.year.text')}</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="tomato">
								<RichText id="feature_prices.year.changes" />
							</Point>
							<Point swatch="sage">
								<RichText id="feature_prices.year.dearest" />
							</Point>
						</ul>
					</div>
				</div>
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">{t('feature_prices.cost.title')}</h2>
						<p className="text-lg text-muted-foreground">
							<RichText
								id="feature_prices.cost.text"
								values={{
									recipes: (chunks) => (
										<PublicLink page="features.recipes" className="font-medium text-primary hover:underline">
											{chunks}
										</PublicLink>
									),
								}}
							/>
						</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="sage">
								<RichText
									id="feature_prices.cost.list"
									values={{
										shopping: (chunks) => (
											<PublicLink page="features.shopping" className="font-medium text-primary hover:underline">
												{chunks}
											</PublicLink>
										),
									}}
								/>
							</Point>
							<Point swatch="cinnamon">
								<RichText id="feature_prices.cost.unknown" />
							</Point>
						</ul>
					</div>
					<img
						src={`/landing/${locale}/recipe-cost.webp`}
						width={780}
						height={1560}
						loading="lazy"
						alt={t('feature_prices.cost.alt')}
						className="h-fit w-[calc(50%-0.5rem)] max-w-64 justify-self-center phone-frame"
					/>
				</div>
			</section>

			<section className="py-16 sm:py-24">
				<div className="page-width grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">{t('feature_prices.data.title')}</h2>
						<p className="text-lg text-muted-foreground">
							<RichText
								id="feature_prices.data.text"
								values={{
									privacy: (chunks) => (
										<PublicLink
											page="legal.show"
											hash="#confidentialite"
											className="font-medium text-primary hover:underline"
										>
											{chunks}
										</PublicLink>
									),
								}}
							/>
						</p>
					</div>
					<ul className="flex flex-col gap-3.5 text-lg lg:pt-3">
						<Point swatch="tomato">
							<RichText id="feature_prices.data.cashback" />
						</Point>
						<Point swatch="mustard">
							<RichText id="feature_prices.data.limit" />
						</Point>
						<Point swatch="sage">
							<RichText
								id="feature_prices.data.assistant"
								values={{
									assistant: (chunks) => (
										<PublicLink page="features.assistant" className="font-medium text-primary hover:underline">
											{chunks}
										</PublicLink>
									),
								}}
							/>
						</Point>
					</ul>
				</div>
			</section>

			<section className="border-t bg-card py-20 sm:py-28">
				<div className="page-width flex flex-col items-start gap-6">
					<h2 className="max-w-3xl text-5xl leading-[0.98] sm:text-7xl">{t('feature_prices.start')}</h2>
					<SignupActions location="footer" />
				</div>
			</section>
		</main>
	);
}
