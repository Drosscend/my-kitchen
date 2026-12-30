import { usePage } from '@inertiajs/react';
import { Point } from '~/components/point';
import { PublicLink } from '~/components/public_link';
import { RichText } from '~/components/rich_text';
import { Seo, type SeoMeta } from '~/components/seo';
import { SignupActions } from '~/components/signup_actions';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

export default function ShoppingList({ seo }: InertiaProps<{ seo: SeoMeta }>) {
	const t = useTranslate();
	const { locale } = usePage().props;

	return (
		<main className="flex-1">
			<Seo meta={seo} />

			<section className="page-width grid grid-cols-1 items-center gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:pb-24">
				<div className="flex flex-col gap-6">
					<h1 className="text-5xl leading-[0.98] sm:text-6xl">{t('feature_shopping.title')}</h1>
					<p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">{t('feature_shopping.lead')}</p>
					<SignupActions location="hero" />
				</div>
				<img
					src={`/landing/${locale}/shopping-desktop.webp`}
					width={2560}
					height={1800}
					alt={t('feature_shopping.list_alt')}
					className="w-full rounded-xl paper-stack"
				/>
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width flex flex-col gap-12 sm:gap-16">
					<div className="flex max-w-2xl flex-col gap-4">
						<h2 className="text-4xl sm:text-5xl">{t('feature_shopping.fills.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('feature_shopping.fills.text')}</p>
					</div>
					<div className="grid grid-cols-1 gap-x-16 gap-y-14 lg:grid-cols-2">
						<div className="grid items-center gap-8 sm:grid-cols-[15rem_minmax(0,1fr)]">
							<img
								src={`/landing/${locale}/shopping-ran-out.webp`}
								width={780}
								height={1560}
								loading="lazy"
								alt={t('feature_shopping.fills.ran_out_alt')}
								className="w-60 phone-frame max-sm:justify-self-center"
							/>
							<div className="flex flex-col gap-3">
								<h3 className="text-2xl sm:text-3xl">{t('feature_shopping.fills.ran_out_title')}</h3>
								<p className="text-muted-foreground">{t('feature_shopping.fills.ran_out')}</p>
								<p className="text-muted-foreground">{t('feature_shopping.fills.threshold')}</p>
							</div>
						</div>
						<div className="grid items-center gap-8 sm:grid-cols-[15rem_minmax(0,1fr)]">
							<img
								src={`/landing/${locale}/shopping-recipe.webp`}
								width={780}
								height={1560}
								loading="lazy"
								alt={t('feature_shopping.fills.recipe_alt')}
								className="w-60 phone-frame max-sm:justify-self-center"
							/>
							<div className="flex flex-col gap-3">
								<h3 className="text-2xl sm:text-3xl">{t('feature_shopping.fills.recipe_title')}</h3>
								<p className="text-muted-foreground">
									<RichText
										id="feature_shopping.fills.recipe"
										values={{
											recipes: (chunks) => (
												<PublicLink page="features.recipes" className="font-medium text-primary hover:underline">
													{chunks}
												</PublicLink>
											),
										}}
									/>
								</p>
								<p className="text-muted-foreground">{t('feature_shopping.fills.several')}</p>
							</div>
						</div>
					</div>
				</div>
			</section>

			<section className="page-width grid grid-cols-1 items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
				<div className="flex flex-col gap-5">
					<h2 className="text-4xl sm:text-5xl">{t('feature_shopping.store.title')}</h2>
					<p className="text-lg text-muted-foreground">{t('feature_shopping.store.text')}</p>
					<ul className="flex flex-col gap-3.5">
						<Point swatch="mustard">
							<RichText id="feature_shopping.store.move" />
						</Point>
						<Point swatch="sage">
							<RichText id="feature_shopping.store.hesitate" />
						</Point>
						<Point swatch="tomato">
							<RichText id="feature_shopping.store.mistake" />
						</Point>
						<Point swatch="cornflower">
							<RichText
								id="feature_shopping.store.together"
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
				<div className="flex justify-center gap-4 sm:gap-6">
					<img
						src={`/landing/${locale}/shopping-mobile.webp`}
						width={780}
						height={1560}
						loading="lazy"
						alt={t('feature_shopping.store.phone_alt')}
						className="h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
					/>
					<img
						src={`/landing/${locale}/shopping-basket.webp`}
						width={780}
						height={1560}
						loading="lazy"
						alt={t('feature_shopping.store.basket_alt')}
						className="mt-10 h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
					/>
				</div>
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width flex flex-col gap-10 sm:gap-14">
					<div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-16">
						<div className="flex flex-col gap-5">
							<h2 className="text-4xl sm:text-5xl">{t('feature_shopping.shops.title')}</h2>
							<p className="text-lg text-muted-foreground">{t('feature_shopping.shops.text')}</p>
						</div>
						<ul className="flex flex-col gap-3.5 lg:pt-3">
							<Point swatch="sage">
								<RichText id="feature_shopping.shops.here" />
							</Point>
							<Point swatch="cornflower">
								<RichText id="feature_shopping.shops.elsewhere" />
							</Point>
							<Point swatch="mustard">
								<RichText id="feature_shopping.shops.deals" />
							</Point>
							<Point swatch="tomato">
								<RichText
									id="feature_shopping.shops.limit"
									values={{
										prices: (chunks) => (
											<PublicLink page="features.prices" className="font-medium text-primary hover:underline">
												{chunks}
											</PublicLink>
										),
									}}
								/>
							</Point>
						</ul>
					</div>
					<img
						src={`/landing/${locale}/shopping-shops.webp`}
						width={2560}
						height={1800}
						loading="lazy"
						alt={t('feature_shopping.shops.alt')}
						className="w-full rounded-xl paper-stack"
					/>
				</div>
			</section>

			<section className="py-16 sm:py-24">
				<div className="page-width grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
					<div className="flex justify-center gap-4 max-lg:order-last sm:gap-6">
						<img
							src={`/landing/${locale}/shopping-store.webp`}
							width={780}
							height={1560}
							loading="lazy"
							alt={t('feature_shopping.back.store_alt')}
							className="h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
						/>
						<img
							src={`/landing/${locale}/shopping-pantry.webp`}
							width={780}
							height={1560}
							loading="lazy"
							alt={t('feature_shopping.back.pantry_alt')}
							className="mt-10 h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
						/>
					</div>
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">{t('feature_shopping.back.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('feature_shopping.back.text')}</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="mustard">
								<RichText id="feature_shopping.back.known" />
							</Point>
							<Point swatch="cinnamon">
								<RichText
									id="feature_shopping.back.first"
									values={{
										expiry: (chunks) => (
											<PublicLink page="features.expiry" className="font-medium text-primary hover:underline">
												{chunks}
											</PublicLink>
										),
									}}
								/>
							</Point>
							<Point swatch="cornflower">
								<RichText id="feature_shopping.back.household" />
							</Point>
							<Point swatch="sage">
								<RichText
									id="feature_shopping.back.receipt"
									values={{
										prices: (chunks) => (
											<PublicLink page="features.prices" className="font-medium text-primary hover:underline">
												{chunks}
											</PublicLink>
										),
									}}
								/>
							</Point>
						</ul>
					</div>
				</div>
			</section>

			<section className="border-y bg-card py-16 sm:py-20">
				<div className="page-width flex flex-col gap-5">
					<h2 className="max-w-3xl text-4xl sm:text-5xl">{t('feature_shopping.assistant.title')}</h2>
					<p className="max-w-3xl text-lg text-muted-foreground">{t('feature_shopping.assistant.text')}</p>
					<PublicLink page="features.assistant" className="w-fit font-semibold text-primary hover:underline">
						{t('marketing.connect_link')}
					</PublicLink>
				</div>
			</section>

			<section className="page-width flex flex-col items-start gap-6 py-20 sm:py-28">
				<h2 className="max-w-3xl text-5xl leading-[0.98] sm:text-7xl">{t('feature_shopping.start')}</h2>
				<SignupActions location="footer" />
			</section>
		</main>
	);
}
