import { Link } from '@adonisjs/inertia/react'
import { Seo, type SeoMeta } from '~/components/seo'
import { Point } from '~/home/point'
import { SignupActions } from '~/home/signup_actions'
import { type InertiaProps } from '~/types'

export default function ShoppingList({ seo }: InertiaProps<{ seo: SeoMeta }>) {
  return (
    <main className="flex-1">
      <Seo meta={seo} />

      <section className="page-width grid grid-cols-1 items-center gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:pb-24">
        <div className="flex flex-col gap-6">
          <h1 className="text-5xl leading-[0.98] sm:text-6xl">
            Une liste de courses qui connaît ton garde-manger.
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">
            Mon Garde-Manger ajoute à ta liste de courses les produits que tu viens de terminer. En
            magasin, tu coches tes articles rayon par rayon. De retour chez toi, tu ranges tes
            achats dans l'inventaire sans les saisir à nouveau.
          </p>
          <SignupActions location="hero" />
        </div>
        <div className="relative pb-10">
          <img
            src="/landing/shopping-desktop.webp"
            width={2560}
            height={1640}
            alt="Liste de courses triée par rayon : fruits et légumes, frais, épicerie, surgelés et autres, avec deux articles déjà dans le panier."
            className="w-full rounded-xl paper-stack"
          />
          <img
            src="/landing/shopping-mobile.webp"
            width={780}
            height={1688}
            alt="La même liste sur téléphone, avec le panier en bas de l'écran."
            className="absolute right-[-0.5rem] bottom-0 w-[32%] max-w-52 rounded-[1.75rem] border-[6px] border-[#2b2520] shadow-[0_30px_50px_-24px_rgb(41_35_30/0.55)]"
          />
        </div>
      </section>

      <section className="border-y bg-card py-16 sm:py-24">
        <div className="page-width grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-5">
            <h2 className="text-4xl sm:text-5xl">Un produit terminé s'ajoute tout seul.</h2>
            <p className="text-lg text-muted-foreground">
              Quand tu retires de l'inventaire le dernier paquet de riz, il apparaît dans ta liste
              de courses avec la quantité de ton dernier achat. Si tu ne comptes pas en racheter, tu
              annules d'un geste.
            </p>
            <ul className="flex flex-col gap-3.5">
              <Point swatch="mustard">
                <strong>Un seuil de stock bas</strong> ajoute le produit avant qu'il n'en reste
                plus.
              </Point>
              <Point swatch="tomato">
                <strong>Depuis une recette</strong>, tu ajoutes les ingrédients qui te manquent pour
                la cuisiner.
              </Point>
            </ul>
          </div>
          <div className="flex flex-col gap-5">
            <h2 className="text-4xl sm:text-5xl">Triée par rayon pour le magasin.</h2>
            <p className="text-lg text-muted-foreground">
              Tu écris « tomates » et l'article se place avec les fruits et légumes, avec une
              quantité que tu peux changer. Les articles cochés quittent la liste et rejoignent le
              panier.
            </p>
            <ul className="flex flex-col gap-3.5">
              <Point swatch="sage">
                <strong>Le stock restant</strong> se lit dans la fiche de l'article, quand tu
                hésites devant le rayon.
              </Point>
              <Point swatch="cornflower">
                <strong>Les produits ménagers</strong> trouvent aussi leur place dans la liste, sans
                entrer dans l'inventaire.
              </Point>
            </ul>
          </div>
        </div>
      </section>

      <section className="page-width grid grid-cols-1 items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-5">
          <h2 className="text-4xl sm:text-5xl">Au retour, le panier devient ton stock.</h2>
          <p className="text-lg text-muted-foreground">
            « Ranger les achats » reprend tout ce que tu as coché. Pour un produit frais, tu choisis
            trois jours, une semaine, deux semaines ou la date exacte du paquet. Le reste entre dans
            l'inventaire sans date.
          </p>
          <ul className="flex flex-col gap-3.5">
            <Point swatch="mustard">
              <strong>Un produit que tu as déjà</strong> reçoit un nouveau paquet, avec sa propre
              date.
            </Point>
            <Point swatch="cinnamon">
              <strong>Les dates choisies</strong> servent ensuite au{' '}
              <Link route="features.expiry" className="font-medium text-primary hover:underline">
                suivi des péremptions
              </Link>
              .
            </Point>
          </ul>
        </div>
        <img
          src="/landing/shopping-store.webp"
          width={780}
          height={1688}
          loading="lazy"
          alt="Écran « Ranger les achats » sur téléphone : les poireaux sont datés du 19 décembre, les clémentines attendent leur date."
          className="w-64 justify-self-center rounded-[1.75rem] border-[6px] border-[#2b2520] shadow-[0_30px_50px_-24px_rgb(41_35_30/0.55)] sm:w-72"
        />
      </section>

      <section className="border-y bg-card py-16 sm:py-20">
        <div className="page-width flex max-w-3xl flex-col gap-5">
          <h2 className="text-4xl sm:text-5xl">Ton assistant remplit la liste avec toi.</h2>
          <p className="text-lg text-muted-foreground">
            Relié à Claude ou à ChatGPT, Mon Garde-Manger te laisse demander la liste de courses de
            la semaine. L'assistant regarde ce qu'il te reste et{' '}
            <Link route="features.recipes" className="font-medium text-primary hover:underline">
              tes recettes
            </Link>
            , puis ajoute les articles à ta liste.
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
          Commence par tes prochaines courses.
        </h2>
        <SignupActions location="footer" />
      </section>
    </main>
  )
}
