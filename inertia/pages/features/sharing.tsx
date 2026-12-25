import { Link } from '@adonisjs/inertia/react';
import { SharedFridge, TwoFridges } from '~/components/household_fridge';
import { InvitationLetters } from '~/components/invitation_letters';
import { Point } from '~/components/point';
import { Seo, type SeoMeta } from '~/components/seo';
import { SignupActions } from '~/components/signup_actions';
import { type InertiaProps } from '~/types';

export default function HouseholdSharing({ seo }: InertiaProps<{ seo: SeoMeta }>) {
	return (
		<main className="flex-1">
			<Seo meta={seo} />

			<section className="page-width grid grid-cols-1 items-center gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-2 lg:gap-16 lg:pb-24">
				<div className="flex flex-col gap-6">
					<h1 className="text-5xl leading-[0.98] sm:text-6xl">
						Ta liste de courses et ton garde-manger, partagés en famille.
					</h1>
					<p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">
						Invite les personnes avec qui tu vis&nbsp;: vous avez le même inventaire, la même liste de courses et les
						mêmes recettes, chacun avec son propre compte. C'est gratuit, quel que soit le nombre de personnes.
					</p>
					<SignupActions location="hero" />
				</div>
				<SharedFridge />
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
					<div className="flex justify-center gap-4 max-lg:order-last sm:gap-6">
						<img
							src="/landing/shopping-pantry.webp"
							width={780}
							height={1560}
							loading="lazy"
							alt="Inventaire sur téléphone : chaque produit avec sa quantité et sa date de péremption."
							className="h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
						/>
						<img
							src="/landing/shopping-mobile.webp"
							width={780}
							height={1560}
							loading="lazy"
							alt="Liste de courses sur téléphone : 15 articles encore à acheter, rayon par rayon, et 8 dans le panier."
							className="mt-10 h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
						/>
					</div>
					<div className="flex flex-col gap-5">
						<h2 className="text-4xl sm:text-5xl">Une seule cuisine, sur le téléphone de chacun.</h2>
						<p className="text-lg text-muted-foreground">
							Un foyer réunit les personnes qui partagent une cuisine. Chaque membre consulte et modifie tout ce qu'il
							contient, depuis son téléphone ou son ordinateur.
						</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="sage">
								<strong>L'inventaire</strong> indique ce qu'il reste à la maison, même quand quelqu'un d'autre a rangé
								les courses.
							</Point>
							<Point swatch="cornflower">
								<strong>
									La{' '}
									<Link route="features.shopping" className="text-primary hover:underline">
										liste de courses
									</Link>
								</strong>{' '}
								rassemble ce que chacun a ajouté. Un produit terminé s'y met tout seul.
							</Point>
							<Point swatch="tomato">
								<strong>
									Les{' '}
									<Link route="features.recipes" className="text-primary hover:underline">
										recettes
									</Link>
								</strong>{' '}
								sont dans une bibliothèque commune, que chacun complète et corrige.
							</Point>
							<Point swatch="cinnamon">
								<strong>Une recette lancée en mode cuisine</strong> apparaît chez les autres membres, qui l'ouvrent sans
								code.
							</Point>
							<Point swatch="mustard">
								<strong>Le matin, chaque membre</strong> reçoit un e-mail quand un produit{' '}
								<Link route="features.expiry" className="font-medium text-primary hover:underline">
									approche de sa date
								</Link>
								.
							</Point>
						</ul>
					</div>
				</div>
			</section>

			<section className="page-width grid grid-cols-1 items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
				<div className="flex flex-col gap-5">
					<h2 className="text-4xl sm:text-5xl">
						Une invitation par <span className="whitespace-nowrap">e-mail</span> ou par lien.
					</h2>
					<p className="text-lg text-muted-foreground">
						Depuis la page de ton foyer, tu envoies une invitation à une adresse, ou tu crées un lien à coller dans une
						conversation. La personne ouvre l'invitation, crée son compte si elle n'en a pas, et rejoint le foyer.
					</p>
					<ul className="flex flex-col gap-3.5">
						<Point swatch="mustard">
							<strong>Une invitation dure sept jours.</strong> Un même lien peut servir à plusieurs personnes, et tu
							l'annules quand tu veux.
						</Point>
						<Point swatch="sage">
							<strong>Tu gères ton foyer</strong>&nbsp;: c'est toi qui invites, qui retires un membre et qui règles les
							délais des alertes.
						</Point>
						<Point swatch="tomato">
							<strong>Un ami qui cuisine avec toi un soir</strong> n'a besoin ni d'invitation ni de compte&nbsp;: il
							scanne le QR code du mode cuisine.
						</Point>
					</ul>
				</div>
				<InvitationLetters />
			</section>

			<section className="border-y bg-card py-16 sm:py-24">
				<div className="page-width grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
					<TwoFridges />
					<div className="flex flex-col gap-5 max-lg:order-first">
						<h2 className="text-4xl sm:text-5xl">Ton foyer, et ceux que tu rejoins.</h2>
						<p className="text-lg text-muted-foreground">
							Ton foyer est créé à ton inscription. Tu peux en rejoindre d'autres, celui de tes parents ou de ta
							colocation par exemple, et passer de l'un à l'autre depuis le haut de l'écran.
						</p>
						<ul className="flex flex-col gap-3.5">
							<Point swatch="cornflower">
								<strong>Rien ne se mélange.</strong> Chaque foyer garde son inventaire, sa liste et ses recettes.
							</Point>
							<Point swatch="cinnamon">
								<strong>Tu peux quitter un foyer que tu as rejoint.</strong> Ce que tu y as ajouté y reste, et le tien
								ne change pas.
							</Point>
							<Point swatch="mustard">
								<strong>Les alertes se coupent foyer par foyer</strong>, si tu ne veux suivre que le tien.
							</Point>
							<Point swatch="sage">
								<strong>
									Ton{' '}
									<Link route="features.assistant" className="text-primary hover:underline">
										assistant IA
									</Link>
								</strong>{' '}
								travaille dans tous tes foyers, et te demande lequel quand tu ne le précises pas.
							</Point>
						</ul>
					</div>
				</div>
			</section>

			<section className="page-width flex flex-col items-start gap-6 py-20 sm:py-28">
				<h2 className="max-w-3xl text-5xl leading-[0.98] sm:text-7xl">Crée ton foyer, puis invite les tiens.</h2>
				<SignupActions location="footer" />
			</section>
		</main>
	);
}
