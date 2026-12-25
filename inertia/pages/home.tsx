import { Link } from '@adonisjs/inertia/react';
import { AssistantChat } from '~/components/assistant_chat';
import { ConnectorGuide } from '~/components/connector_guide';
import { CookingDevices } from '~/components/cooking_devices';
import { Faq } from '~/components/faq';
import { FridgeCompare } from '~/components/fridge_compare';
import { InventoryScreens } from '~/components/inventory_screens';
import { InvitationLetters } from '~/components/invitation_letters';
import { Point } from '~/components/point';
import { RecipeScreen } from '~/components/recipe_screen';
import { JsonLd, Seo, type SeoMeta } from '~/components/seo';
import { SignupActions } from '~/components/signup_actions';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{ mcpUrl: string; seo: SeoMeta }>;

export default function Home({ mcpUrl, seo }: PageProps) {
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
					'inLanguage': 'fr',
					'isAccessibleForFree': true,
					'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR' },
					'author': { '@type': 'Person', 'name': 'Kévin Véronési', 'url': 'https://kevin-dev.com' },
				}}
			/>

			<section className="page-width grid grid-cols-1 items-center gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-2 lg:gap-16 lg:pb-24">
				<div className="flex flex-col gap-6">
					<h1 className="text-5xl leading-[0.98] sm:text-6xl xl:text-7xl">
						Ton garde-manger et tes recettes, dans une seule application.
					</h1>
					<p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">
						Mon Garde-Manger est une application gratuite qui tient l'inventaire de ta cuisine avec les dates de
						péremption et range tes recettes. Tu la partages avec les personnes de ton foyer. Reliée à Claude ou à
						ChatGPT, elle se met à jour d'une photo de tes courses et te propose des recettes avec ce qu'il te reste.
					</p>
					<SignupActions location="hero" />
					<ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
						<Point swatch="mustard">Gratuit</Point>
						<Point swatch="tomato">Sans publicité</Point>
						<Point swatch="sage">Hébergé en Europe</Point>
						<Point swatch="cornflower">Partagé en famille</Point>
					</ul>
				</div>
				<FridgeCompare />
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">Ce qui périme d'abord, en haut de la liste.</h2>
						<p className="text-lg text-muted-foreground">
							Tu notes chaque ingrédient avec sa quantité et sa date. Quand tu en as plusieurs paquets, chacun garde la
							sienne. Ce qui arrive à péremption remonte en haut de l'inventaire.
						</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="tomato">
								<strong>Une DLC dépassée déclenche une alerte.</strong> Une date « à consommer de préférence » invite
								seulement à vérifier.
							</Point>
							<Point swatch="cornflower">
								<strong>Congeler met la date en pause.</strong> Le paquet revient dans les alertes quand tu le sors.
							</Point>
							<Point swatch="mustard">
								<strong>Les paquets les plus anciens partent d'abord.</strong> Quand tu retires 200 g, le stock se vide
								dans l'ordre des dates.
							</Point>
							<Point swatch="sage">
								<strong>Un produit terminé</strong> s'ajoute à ta{' '}
								<Link route="features.shopping" className="font-medium text-primary hover:underline">
									liste de courses
								</Link>
								.
							</Point>
						</ul>
						<Link route="features.expiry" className="w-fit font-semibold text-primary hover:underline">
							Le suivi des dates de péremption en détail
						</Link>
					</div>
					<InventoryScreens />
				</div>
			</section>

			<section className="page-width grid grid-cols-1 items-center gap-12 py-16 sm:py-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
				<RecipeScreen className="max-lg:order-last" />
				<div className="flex flex-col gap-5">
					<h2 className="text-4xl sm:text-5xl">Des recettes faciles à suivre en cuisinant.</h2>
					<p className="text-lg text-muted-foreground">
						Chaque étape affiche les ingrédients qu'elle utilise, avec leur quantité : tu n'as plus à remonter la liste
						les mains pleines de farine. Les minuteurs se lancent depuis l'étape.
					</p>
					<ul className="flex flex-col gap-3.5">
						<Point swatch="tomato">
							<strong>Ton assistant écrit la recette pour toi</strong>, à partir d'une idée, d'un lien ou de la photo
							d'un livre, et l'enregistre dans ta bibliothèque.
						</Point>
						<Point swatch="mustard">
							<strong>« Copier la recette »</strong> la met en texte pour l'envoyer à un proche.
						</Point>
					</ul>
					<Link route="features.recipes" className="w-fit font-semibold text-primary hover:underline">
						L'application de recettes en détail
					</Link>
				</div>
			</section>

			<section className="border-y bg-card ruled py-16 sm:py-24">
				<div className="page-width flex flex-col gap-10 sm:gap-14">
					<div className="flex max-w-2xl flex-col gap-4">
						<h2 className="text-4xl sm:text-5xl">Cuisiner à plusieurs, sur tous tes écrans.</h2>
						<p className="text-lg text-muted-foreground">
							Le mode cuisine affiche la recette en plein écran, une étape à la fois. Tes proches le rejoignent depuis
							leur téléphone en scannant un QR code, sans créer de compte. Quand quelqu'un change d'étape ou lance un
							minuteur, tous les écrans suivent.
						</p>
					</div>
					<CookingDevices />
				</div>
			</section>

			<section className="page-width grid grid-cols-1 items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
				<div className="flex flex-col gap-5">
					<h2 className="text-4xl sm:text-5xl">Un garde-manger pour tout le foyer.</h2>
					<p className="text-lg text-muted-foreground">
						Invite les personnes avec qui tu vis. Vous partagez l'inventaire, la liste de courses et les recettes,
						chacun avec son propre compte.
					</p>
					<ul className="flex flex-col gap-3.5">
						<Point swatch="cornflower">
							<strong>La liste de courses</strong> rassemble ce que chacun a ajouté.
						</Point>
						<Point swatch="mustard">
							<strong>L'alerte du matin</strong> prévient tous les membres de ce qui périme.
						</Point>
						<Point swatch="sage">
							<strong>Tu as ton propre foyer</strong>, et tu peux en rejoindre d'autres, celui de tes parents par
							exemple.
						</Point>
					</ul>
					<Link route="features.sharing" className="w-fit font-semibold text-primary hover:underline">
						Le partage en famille en détail
					</Link>
				</div>
				<InvitationLetters />
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width flex flex-col gap-16 sm:gap-20">
					<div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
						<AssistantChat />
						<div className="flex flex-col gap-5 lg:sticky lg:top-8">
							<h2 className="text-4xl sm:text-5xl">Ton assistant IA tient le stock avec toi.</h2>
							<p className="text-lg text-muted-foreground">
								Connecte Mon Garde-Manger à Claude ou à ChatGPT. L'assistant lit ton inventaire et tes recettes, et les
								met à jour quand tu le lui demandes, jusqu'à retirer du stock ce que tu viens de cuisiner.
							</p>
							<ul className="flex flex-col gap-3.5">
								<Point swatch="mustard">
									<strong>Au retour des courses</strong>, envoie-lui une photo : il ajoute les produits à ton
									garde-manger.
								</Point>
								<Point swatch="tomato">
									<strong>Pour le repas du soir</strong>, il propose une recette avec ce qui périme et l'enregistre si
									elle te plaît.
								</Point>
								<Point swatch="sage">
									<strong>Avant de faire les courses</strong>, il prépare ta liste à partir du stock bas et des recettes
									que tu veux faire.
								</Point>
								<Point swatch="cornflower">
									Tu l'autorises une fois, tu le révoques quand tu veux depuis ton compte.
								</Point>
							</ul>
							<Link route="features.assistant" className="w-fit font-semibold text-primary hover:underline">
								L'assistant IA en détail
							</Link>
						</div>
					</div>

					<div className="flex flex-col gap-8">
						<h2 className="text-4xl sm:text-5xl">Le brancher prend deux minutes.</h2>
						<ConnectorGuide mcpUrl={mcpUrl} />
					</div>
				</div>
			</section>

			<section className="border-b py-16 sm:py-20">
				<div className="page-width grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
					<h2 className="text-4xl sm:text-5xl">Ce qui ne changera pas.</h2>
					<dl className="divide-y border-y">
						{[
							['Prix', 'Gratuit, partage compris'],
							['Publicité et pistage', 'Aucun'],
							['Hébergement', 'Allemagne, Union européenne'],
							['Tes données', 'Supprimées quand tu veux depuis ton compte'],
							['Invités en cuisine', 'Sans compte'],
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
				<h2 className="max-w-3xl text-5xl leading-[0.98] sm:text-7xl">Commence par ce qui traîne dans ton frigo.</h2>
				<SignupActions location="footer" />
			</section>
		</main>
	);
}
