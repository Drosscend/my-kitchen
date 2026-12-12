import { Link } from '@adonisjs/inertia/react'
import { Seo, type SeoMeta } from '~/components/seo'
import { FridgeCompare } from '~/home/fridge_compare'
import { InventoryScreens } from '~/home/inventory_screens'
import { Point } from '~/home/point'
import { SignupActions } from '~/home/signup_actions'
import { type InertiaProps } from '~/types'

export default function ExpiryDates({ seo }: InertiaProps<{ seo: SeoMeta }>) {
  return (
    <main className="flex-1">
      <Seo meta={seo} />

      <section className="page-width grid grid-cols-1 items-center gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-2 lg:gap-16 lg:pb-24">
        <div className="flex flex-col gap-6">
          <h1 className="text-5xl leading-[0.98] sm:text-6xl">
            L'application qui suit les dates de péremption de ton frigo et de tes placards.
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">
            Tu notes chaque produit avec sa quantité et la date imprimée sur le paquet. Mon
            Garde-Manger place en haut ce qui périme d'abord et te prévient le matin lorsqu'un
            produit approche de sa date.
          </p>
          <SignupActions location="hero" />
        </div>
        <FridgeCompare />
      </section>

      <section className="border-y bg-card py-16 sm:py-24">
        <div className="page-width grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="flex flex-col gap-5">
            <h2 className="text-4xl sm:text-5xl">DLC ou DDM, chaque date compte à sa façon.</h2>
            <p className="text-lg text-muted-foreground">
              Une date limite de consommation (DLC) est une limite de sécurité : une fois passée, le
              produit est signalé comme périmé. Une date de durabilité minimale (DDM), « à consommer
              de préférence avant », ne parle que de qualité : une fois passée, l'application
              t'invite seulement à vérifier le produit.
            </p>
            <ul className="flex flex-col gap-3.5">
              <Point swatch="tomato">
                <strong>Les produits frais</strong> passent en alerte quelques jours avant leur
                date.
              </Point>
              <Point swatch="mustard">
                <strong>L'épicerie sèche</strong> te prévient deux semaines avant, un mois pour les
                épices.
              </Point>
              <Point swatch="sage">
                <strong>Le délai se règle</strong> pour chaque catégorie depuis ton compte.
              </Point>
            </ul>
          </div>
          <InventoryScreens />
        </div>
      </section>

      <section className="page-width grid grid-cols-1 gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-5">
          <h2 className="text-4xl sm:text-5xl">Une date par paquet.</h2>
          <p className="text-lg text-muted-foreground">
            Quand tu as deux paquets de crème achetés à une semaine d'écart, chacun garde sa date.
            Lorsque tu retires une quantité, le stock se vide en commençant par le paquet qui périme
            le plus tôt.
          </p>
          <ul className="flex flex-col gap-3.5">
            <Point swatch="cornflower">
              <strong>Congeler met la date en pause.</strong> Le paquet revient dans les alertes
              quand tu le sors du congélateur.
            </Point>
            <Point swatch="cinnamon">
              <strong>Un seuil de stock bas</strong> ajoute le produit à ta{' '}
              <Link route="features.shopping" className="font-medium text-primary hover:underline">
                liste de courses
              </Link>
              .
            </Point>
          </ul>
        </div>
        <div className="flex flex-col gap-5">
          <h2 className="text-4xl sm:text-5xl">Le point du matin.</h2>
          <p className="text-lg text-muted-foreground">
            À 8 h, tu reçois un e-mail qui liste les produits arrivés près de leur date, ou au-delà,
            depuis le point précédent. La même alerte peut arriver en notification sur ton téléphone
            ou ton ordinateur. Un jour sans nouveauté, tu ne reçois rien.
          </p>
          <ul className="flex flex-col gap-3.5">
            <Point swatch="mustard">
              <strong>Le point du matin se coupe</strong> depuis ton compte, par e-mail comme en
              notification.
            </Point>
            <Point swatch="sage">
              <strong>Sur iPhone</strong>, les notifications demandent d'ajouter l'application à
              l'écran d'accueil.
            </Point>
          </ul>
        </div>
      </section>

      <section className="border-y bg-card py-16 sm:py-20">
        <div className="page-width flex max-w-3xl flex-col gap-5">
          <h2 className="text-4xl sm:text-5xl">Une recette avec ce qui périme.</h2>
          <p className="text-lg text-muted-foreground">
            Relié à Claude ou à ChatGPT, ton assistant lit ce qui arrive à péremption et te propose
            un plat pour le finir. Il l'enregistre dans{' '}
            <Link route="features.recipes" className="font-medium text-primary hover:underline">
              tes recettes
            </Link>{' '}
            s'il te plaît, puis retire du stock ce que tu as cuisiné.
          </p>
          <Link
            route="features.assistant"
            className="w-fit font-semibold text-primary hover:underline"
          >
            Relier Mon Garde-Manger à un assistant IA
          </Link>
        </div>
      </section>

      <section className="page-width flex flex-col items-start gap-6 py-20 sm:py-28">
        <h2 className="max-w-3xl text-5xl leading-[0.98] sm:text-7xl">
          Commence par ce qui traîne dans ton frigo.
        </h2>
        <SignupActions location="footer" />
      </section>
    </main>
  )
}
