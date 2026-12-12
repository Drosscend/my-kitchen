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
            Une liste de courses reliée à ton garde-manger.
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">
            Quand tu termines un produit, Mon Garde-Manger l'ajoute à ta liste. Au retour du
            magasin, ce que tu as coché passe dans ton inventaire : tu n'as rien à saisir une
            deuxième fois.
          </p>
          <SignupActions location="hero" />
        </div>
        <img
          src="/landing/shopping-desktop.webp"
          width={2560}
          height={1800}
          alt="Liste de 23 articles triée par rayon : fruits et légumes, frais, épicerie, surgelés et autres."
          className="w-full rounded-xl paper-stack"
        />
      </section>

      <section className="border-y bg-card py-16 sm:py-24">
        <div className="page-width flex flex-col gap-12 sm:gap-16">
          <div className="flex max-w-2xl flex-col gap-4">
            <h2 className="text-4xl sm:text-5xl">Une liste qui se remplit avant les courses.</h2>
            <p className="text-lg text-muted-foreground">
              Une partie de la liste vient de ton stock et de tes recettes. Tu complètes en tapant
              quelques lettres : pour un produit courant, la quantité et le rayon sont déjà remplis.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-x-16 gap-y-14 lg:grid-cols-2">
            <div className="grid items-center gap-8 sm:grid-cols-[15rem_minmax(0,1fr)]">
              <img
                src="/landing/shopping-ran-out.webp"
                width={780}
                height={1560}
                loading="lazy"
                alt="Inventaire sur téléphone : le riz basmati est à zéro et un message annonce qu'il est ajouté aux courses, avec un bouton « Annuler »."
                className="w-60 phone-frame max-sm:justify-self-center"
              />
              <div className="flex flex-col gap-3">
                <h3 className="text-2xl sm:text-3xl">Ce que tu viens de terminer</h3>
                <p className="text-muted-foreground">
                  Le riz tombe à zéro dans l'inventaire : il s'ajoute à la liste, avec la quantité
                  de ton dernier achat. Si tu ne comptes pas en racheter, tu annules.
                </p>
                <p className="text-muted-foreground">
                  Pour ce qui ne doit jamais manquer, fixe un seuil de stock bas. Le produit
                  s'ajoute dès que tu passes en dessous.
                </p>
              </div>
            </div>
            <div className="grid items-center gap-8 sm:grid-cols-[15rem_minmax(0,1fr)]">
              <img
                src="/landing/shopping-recipe.webp"
                width={780}
                height={1560}
                loading="lazy"
                alt="Ingrédients d'un taboulé : la semoule, les tomates et le concombre sont cochés, les autres sont en stock."
                className="w-60 phone-frame max-sm:justify-self-center"
              />
              <div className="flex flex-col gap-3">
                <h3 className="text-2xl sm:text-3xl">Ce qu'il te faut pour une recette</h3>
                <p className="text-muted-foreground">
                  Tu prévois un taboulé ? Depuis{' '}
                  <Link
                    route="features.recipes"
                    className="font-medium text-primary hover:underline"
                  >
                    la recette
                  </Link>
                  , «&nbsp;Ajouter aux courses&nbsp;» coche la semoule, les tomates et le concombre,
                  absents de ton inventaire.
                </p>
                <p className="text-muted-foreground">
                  Les ingrédients que tu as sont signalés «&nbsp;En stock&nbsp;». Tu peux les cocher
                  aussi, s'il n'en reste pas assez.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-width grid grid-cols-1 items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-5">
          <h2 className="text-4xl sm:text-5xl">En magasin, un rayon après l'autre.</h2>
          <p className="text-lg text-muted-foreground">
            Les fruits et légumes, le frais, l'épicerie et les surgelés ont chacun leur carte. Tu
            coches un article, il quitte la liste et rejoint le panier : l'écran ne montre plus que
            ce qu'il te reste à prendre.
          </p>
          <ul className="flex flex-col gap-3.5">
            <Point swatch="sage">
              <strong>Tu hésites à en reprendre ?</strong> La fiche d'un article indique ce qu'il
              t'en reste chez toi.
            </Point>
            <Point swatch="tomato">
              <strong>Un article coché par erreur</strong> revient dans la liste depuis le panier.
            </Point>
          </ul>
        </div>
        <div className="flex justify-center gap-4 sm:gap-6">
          <img
            src="/landing/shopping-mobile.webp"
            width={780}
            height={1560}
            loading="lazy"
            alt="Liste de courses sur téléphone : 15 articles encore à acheter, rayon par rayon, et 8 dans le panier."
            className="h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
          />
          <img
            src="/landing/shopping-basket.webp"
            width={780}
            height={1560}
            loading="lazy"
            alt="Contenu du panier : tomates, concombre, avocats, yaourts, saumon fumé, riz basmati, semoule et éponges."
            className="h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame mt-10"
          />
        </div>
      </section>

      <section className="border-y bg-card py-16 sm:py-24">
        <div className="page-width grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex justify-center gap-4 max-lg:order-last sm:gap-6">
            <img
              src="/landing/shopping-store.webp"
              width={780}
              height={1560}
              loading="lazy"
              alt="Écran « Ranger les achats » : les tomates et le concombre ont leur date, les avocats attendent la leur."
              className="h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame"
            />
            <img
              src="/landing/shopping-pantry.webp"
              width={780}
              height={1560}
              loading="lazy"
              alt="Inventaire après le rangement : les mêmes produits, avec leur quantité et leur date de péremption."
              className="h-fit w-[calc(50%-0.5rem)] max-w-64 phone-frame mt-10"
            />
          </div>
          <div className="flex flex-col gap-5">
            <h2 className="text-4xl sm:text-5xl">
              Au retour, tes achats passent dans l'inventaire.
            </h2>
            <p className="text-lg text-muted-foreground">
              «&nbsp;Ranger les achats&nbsp;» reprend ton panier, avec les quantités. L'application
              te demande seulement une date pour les produits frais : trois jours, une semaine, deux
              semaines ou celle du paquet.
            </p>
            <ul className="flex flex-col gap-3.5">
              <Point swatch="mustard">
                <strong>Un produit que tu as déjà</strong> reçoit un nouveau paquet, avec sa propre
                date.
              </Point>
              <Point swatch="cinnamon">
                <strong>Ce qui périme d'abord</strong> remonte ensuite en haut de l'inventaire,
                grâce au{' '}
                <Link route="features.expiry" className="font-medium text-primary hover:underline">
                  suivi des dates de péremption
                </Link>
                .
              </Point>
              <Point swatch="cornflower">
                <strong>Les produits ménagers</strong> quittent la liste sans entrer dans
                l'inventaire, sauf si tu les coches.
              </Point>
            </ul>
          </div>
        </div>
      </section>

      <section className="page-width flex flex-col gap-5 py-16 sm:py-20">
        <h2 className="max-w-3xl text-4xl sm:text-5xl">Ton assistant IA prépare la liste.</h2>
        <p className="max-w-3xl text-lg text-muted-foreground">
          Relie Mon Garde-Manger à Claude ou à ChatGPT, puis dis-lui ce que tu veux cuisiner cette
          semaine. Il regarde tes recettes et ton stock, et ajoute à ta liste ce qui manque.
        </p>
        <Link
          route="features.assistant"
          className="w-fit font-semibold text-primary hover:underline"
        >
          Relier Mon Garde-Manger à un assistant IA
        </Link>
      </section>

      <section className="border-t bg-card py-20 sm:py-28">
        <div className="page-width flex flex-col items-start gap-6">
          <h2 className="max-w-3xl text-5xl leading-[0.98] sm:text-7xl">
            Commence par tes prochaines courses.
          </h2>
          <SignupActions location="footer" />
        </div>
      </section>
    </main>
  )
}
