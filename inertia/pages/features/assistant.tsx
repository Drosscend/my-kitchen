import { AssistantChat } from '~/components/assistant_chat';
import { ConnectorGuide } from '~/components/connector_guide';
import { Point } from '~/components/point';
import { PublicLink } from '~/components/public_link';
import { RichText } from '~/components/rich_text';
import { Seo, type SeoMeta } from '~/components/seo';
import { SignupActions } from '~/components/signup_actions';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{ mcpUrl: string; seo: SeoMeta }>;

export default function AiAssistant({ mcpUrl, seo }: PageProps) {
	const t = useTranslate();

	return (
		<main className="flex-1">
			<Seo meta={seo} />

			<section className="page-width grid grid-cols-1 items-start gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 lg:pb-24">
				<div className="flex flex-col gap-6 lg:sticky lg:top-8">
					<h1 className="text-5xl leading-[0.98] sm:text-6xl">{t('feature_assistant.title')}</h1>
					<p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">{t('feature_assistant.lead')}</p>
					<SignupActions location="hero" />
				</div>
				<AssistantChat assistant="Claude" />
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">{t('feature_assistant.ask.title')}</h2>
						<ul className="flex flex-col gap-3.5 text-lg">
							<Point swatch="mustard">
								<RichText id="feature_assistant.ask.groceries" />
							</Point>
							<Point swatch="tomato">
								<RichText
									id="feature_assistant.ask.dinner"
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
								<RichText id="feature_assistant.ask.after" />
							</Point>
							<Point swatch="sage">
								<RichText
									id="feature_assistant.ask.before"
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
									id="feature_assistant.ask.link"
									values={{
										recipes: (chunks) => (
											<PublicLink page="features.recipes" className="font-medium text-primary hover:underline">
												{chunks}
											</PublicLink>
										),
									}}
								/>
							</Point>
							<Point swatch="cornflower">
								<RichText
									id="feature_assistant.ask.receipts"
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
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">{t('feature_assistant.actions.title')}</h2>
						<p className="text-lg text-muted-foreground">{t('feature_assistant.actions.list')}</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="tomato">
								<RichText id="feature_assistant.actions.revoke" />
							</Point>
							<Point swatch="mustard">
								<RichText id="feature_assistant.actions.email" />
							</Point>
							<Point swatch="sage">
								<RichText
									id="feature_assistant.actions.households"
									values={{
										sharing: (chunks) => (
											<PublicLink page="features.sharing" className="text-primary hover:underline">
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

			<section className="page-width flex flex-col gap-8 py-16 sm:py-24">
				<h2 className="text-4xl sm:text-5xl">{t('marketing.connect_title')}</h2>
				<ConnectorGuide mcpUrl={mcpUrl} />
			</section>
		</main>
	);
}
