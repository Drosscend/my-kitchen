import { Link } from '@adonisjs/inertia/react'
import { ConnectorGuide } from '~/components/connector_guide'
import { Seo, type SeoMeta } from '~/components/seo'
import { AssistantChat } from '~/home/assistant_chat'
import { Point } from '~/home/point'
import { SignupActions } from '~/home/signup_actions'
import { type InertiaProps } from '~/types'

type PageProps = InertiaProps<{ mcpUrl: string; seo: SeoMeta }>

export default function AiAssistant({ mcpUrl, seo }: PageProps) {
  return (
    <main className="flex-1">
      <Seo meta={seo} />

      <section className="page-width grid grid-cols-1 items-start gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 lg:pb-24">
        <div className="flex flex-col gap-6 lg:sticky lg:top-8">
          <h1 className="text-5xl leading-[0.98] sm:text-6xl">
            Ton garde-manger dans Claude et ChatGPT.
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">
            Mon Garde-Manger se branche à Claude ou à ChatGPT comme un connecteur. L'assistant lit
            ton inventaire et tes recettes, et les met à jour quand tu le lui demandes. Leurs offres
            gratuites suffisent.
          </p>
          <SignupActions location="hero" />
        </div>
        <AssistantChat />
      </section>

      <section className="border-y bg-card py-16 sm:py-24">
        <div className="page-width grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-5">
            <h2 className="text-4xl sm:text-5xl">Ce que tu peux lui demander.</h2>
            <ul className="flex flex-col gap-3.5 text-lg">
              <Point swatch="mustard">
                <strong>Au retour des courses</strong>, envoie-lui une photo de tes courses : il
                ajoute les produits à ton garde-manger.
              </Point>
              <Point swatch="tomato">
                <strong>Pour le repas du soir</strong>, il propose une recette avec{' '}
                <Link route="features.expiry" className="font-medium text-primary hover:underline">
                  ce qui arrive à péremption
                </Link>{' '}
                et l'enregistre si elle te plaît.
              </Point>
              <Point swatch="cornflower">
                <strong>Après le repas</strong>, il retire du stock ce que le plat a utilisé.
              </Point>
              <Point swatch="sage">
                <strong>Avant de faire les courses</strong>, il remplit{' '}
                <Link
                  route="features.shopping"
                  className="font-medium text-primary hover:underline"
                >
                  ta liste de courses
                </Link>{' '}
                à partir du stock bas et des recettes que tu veux faire.
              </Point>
              <Point swatch="cinnamon">
                <strong>Depuis un lien ou la photo d'un livre</strong>, il écrit la recette et la
                range dans{' '}
                <Link route="features.recipes" className="font-medium text-primary hover:underline">
                  ta bibliothèque
                </Link>
                .
              </Point>
            </ul>
          </div>
          <div className="flex flex-col gap-5">
            <h2 className="text-4xl sm:text-5xl">Dix-sept actions, sur ton compte seulement.</h2>
            <p className="text-lg text-muted-foreground">
              L'assistant peut lire l'inventaire, la liste de courses et les recettes, ajouter,
              modifier ou retirer un ingrédient et ses paquets, retirer du stock ce qu'un plat a
              utilisé, remplir la liste de courses et ranger les achats, et enregistrer, modifier ou
              supprimer une recette. Il ne fait rien d'autre et ne voit que ton compte.
            </p>
            <ul className="flex flex-col gap-3.5">
              <Point swatch="tomato">
                <strong>Tu l'autorises une fois</strong>, et tu lui retires l'accès quand tu veux
                depuis ton compte.
              </Point>
              <Point swatch="mustard">
                <strong>Un e-mail te prévient</strong> chaque fois qu'un nouvel assistant est relié
                à ton compte.
              </Point>
            </ul>
          </div>
        </div>
      </section>

      <section className="page-width flex flex-col gap-8 py-16 sm:py-24">
        <h2 className="text-4xl sm:text-5xl">Le brancher prend deux minutes.</h2>
        <ConnectorGuide mcpUrl={mcpUrl} />
      </section>
    </main>
  )
}
