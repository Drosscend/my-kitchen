import { usePage } from '@inertiajs/react';
import { SharedFridge, TwoFridges } from '~/components/household_fridge';
import { InvitationLetters } from '~/components/invitation_letters';
import { Point } from '~/components/point';
import { PublicLink } from '~/components/public_link';
import { RichText } from '~/components/rich_text';
import { Seo, type SeoMeta } from '~/components/seo';
import { SignupActions } from '~/components/signup_actions';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

export default function HouseholdSharing({ seo }: InertiaProps<{ seo: SeoMeta }>) {
	const t = useTranslate();
	const { locale } = usePage().props;

	return (
		<main className="flex-1">
			<Seo meta={seo} />

			<section className="page-width grid grid-cols-1 items-center gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-2 lg:gap-16 lg:pb-24">
				<div className="flex flex-col gap-6">
					<h1 className="text-5xl leading-[0.98] sm:text-6xl">{t('feature_sharing.title')}</h1>
					<p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">{t('feature_sharing.lead')}</p>
					<SignupActions location="hero" />
				</div>
				<SharedFridge />
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
					<div className="flex justify-center gap-4 max-lg:order-last sm:gap-6">
						<img
							src={`/landing/${locale}/shopping-pantry.webp`}
							width={780}
							height={1560}
							loading="lazy"
							alt={t('feature_sharing.inventory_alt')}
							className="h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
						/>
						<img
							src={`/landing/${locale}/shopping-mobile.webp`}
							width={780}
							height={1560}
							loading="lazy"
							alt={t('feature_sharing.shopping_alt')}
							className="mt-10 h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
						/>
					</div>
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">{t('feature_sharing.kitchen.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('feature_sharing.kitchen.text')}</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="sage">
								<RichText id="feature_sharing.kitchen.inventory" />
							</Point>
							<Point swatch="cornflower">
								<RichText
									id="feature_sharing.kitchen.shopping"
									values={{
										link: (chunks) => (
											<PublicLink page="features.shopping" className="text-primary hover:underline">
												{chunks}
											</PublicLink>
										),
									}}
								/>
							</Point>
							<Point swatch="tomato">
								<RichText
									id="feature_sharing.kitchen.recipes"
									values={{
										link: (chunks) => (
											<PublicLink page="features.recipes" className="text-primary hover:underline">
												{chunks}
											</PublicLink>
										),
									}}
								/>
							</Point>
							<Point swatch="cinnamon">
								<RichText id="feature_sharing.kitchen.cooking" />
							</Point>
							<Point swatch="mustard">
								<RichText
									id="feature_sharing.kitchen.morning"
									values={{
										expiry: (chunks) => (
											<PublicLink page="features.expiry" className="font-medium text-primary hover:underline">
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

			<section className="page-width grid grid-cols-1 items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
				<div className="flex flex-col gap-5">
					<h2 className="text-4xl sm:text-5xl">
						<RichText
							id="feature_sharing.invite.title"
							values={{ email: (chunks) => <span className="whitespace-nowrap">{chunks}</span> }}
						/>
					</h2>
					<p className="text-lg text-muted-foreground">{t('feature_sharing.invite.text')}</p>
					<ul className="flex flex-col gap-3.5">
						<Point swatch="mustard">
							<RichText id="feature_sharing.invite.seven_days" />
						</Point>
						<Point swatch="sage">
							<RichText id="feature_sharing.invite.manage" />
						</Point>
						<Point swatch="tomato">
							<RichText id="feature_sharing.invite.guest" />
						</Point>
					</ul>
				</div>
				<InvitationLetters />
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
					<TwoFridges />
					<div className="flex flex-col gap-5 max-lg:order-first">
						<h2 className="text-4xl sm:text-5xl">{t('feature_sharing.households.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('feature_sharing.households.text')}</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="cornflower">
								<RichText id="feature_sharing.households.apart" />
							</Point>
							<Point swatch="cinnamon">
								<RichText id="feature_sharing.households.leave" />
							</Point>
							<Point swatch="mustard">
								<RichText id="feature_sharing.households.alerts" />
							</Point>
							<Point swatch="sage">
								<RichText
									id="feature_sharing.households.assistant"
									values={{
										link: (chunks) => (
											<PublicLink page="features.assistant" className="text-primary hover:underline">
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

			<section className="page-width flex flex-col items-start gap-6 py-20 sm:py-28">
				<h2 className="max-w-3xl text-5xl leading-[0.98] sm:text-7xl">{t('feature_sharing.start')}</h2>
				<SignupActions location="footer" />
			</section>
		</main>
	);
}
