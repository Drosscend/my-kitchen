import { CookingDevices } from '~/components/cooking_devices';
import { Point } from '~/components/point';
import { PublicLink } from '~/components/public_link';
import { RecipeScreen } from '~/components/recipe_screen';
import { RichText } from '~/components/rich_text';
import { Seo, type SeoMeta } from '~/components/seo';
import { SignupActions } from '~/components/signup_actions';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

export default function RecipeApp({ seo }: InertiaProps<{ seo: SeoMeta }>) {
	const t = useTranslate();

	return (
		<main className="flex-1">
			<Seo meta={seo} />

			<section className="page-width grid grid-cols-1 items-center gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:pb-24">
				<div className="flex flex-col gap-6">
					<h1 className="text-5xl leading-[0.98] sm:text-6xl">{t('feature_recipes.title')}</h1>
					<p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">{t('feature_recipes.lead')}</p>
					<SignupActions location="hero" />
				</div>
				<RecipeScreen />
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">{t('feature_recipes.library.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('feature_recipes.library.text')}</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="sage">
								<RichText id="feature_recipes.library.search" />
							</Point>
							<Point swatch="tomato">
								<RichText
									id="feature_recipes.library.stock"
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
								<RichText
									id="feature_recipes.library.cost"
									values={{
										prices: (chunks) => (
											<PublicLink page="features.prices" className="font-medium text-primary hover:underline">
												{chunks}
											</PublicLink>
										),
									}}
								/>
							</Point>
							<Point swatch="mustard">
								<RichText id="feature_recipes.library.notes" />
							</Point>
							<Point swatch="cornflower">
								<RichText id="feature_recipes.library.copy" />
							</Point>
							<Point swatch="tomato">
								<RichText
									id="feature_recipes.library.shared"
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
						<h2 className="text-4xl sm:text-5xl">{t('feature_recipes.steps.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('feature_recipes.steps.text')}</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="tomato">
								<RichText id="feature_recipes.steps.timer" />
							</Point>
							<Point swatch="cinnamon">
								<RichText id="feature_recipes.steps.converter" />
							</Point>
						</ul>
					</div>
				</div>
			</section>

			<section className="ruled py-16 sm:py-24">
				<div className="page-width flex flex-col gap-10 sm:gap-14">
					<div className="flex max-w-2xl flex-col gap-4">
						<h2 className="text-4xl sm:text-5xl">{t('feature_recipes.cooking.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('feature_recipes.cooking.text')}</p>
						<p className="text-lg text-muted-foreground">{t('feature_recipes.cooking.after')}</p>
					</div>
					<CookingDevices />
				</div>
			</section>

			<section className="border-y bg-card py-16 sm:py-20">
				<div className="page-width flex max-w-3xl flex-col gap-5">
					<h2 className="text-4xl sm:text-5xl">{t('feature_recipes.assistant.title')}</h2>
					<p className="text-lg text-muted-foreground">
						<RichText
							id="feature_recipes.assistant.text"
							values={{
								expiry: (chunks) => (
									<PublicLink page="features.expiry" className="font-medium text-primary hover:underline">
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
				<h2 className="max-w-3xl text-5xl leading-[0.98] sm:text-7xl">{t('feature_recipes.start')}</h2>
				<SignupActions location="footer" />
			</section>
		</main>
	);
}
