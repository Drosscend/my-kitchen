import { Link } from '@adonisjs/inertia/react'
import { Seo, type SeoMeta } from '~/components/seo'
import { CookingDevices } from '~/home/cooking_devices'
import { Point } from '~/home/point'
import { RecipeScreen } from '~/home/recipe_screen'
import { SignupActions } from '~/home/signup_actions'
import { type InertiaProps } from '~/types'

export default function RecipeApp({ seo }: InertiaProps<{ seo: SeoMeta }>) {
  return (
    <main className="flex-1">
      <Seo meta={seo} />

      <section className="page-width grid grid-cols-1 items-center gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:pb-24">
        <div className="flex flex-col gap-6">
          <h1 className="text-5xl leading-[0.98] sm:text-6xl">
            Une application pour ranger tes recettes et les cuisiner.
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">
            Mon Garde-Manger garde tes recettes au même endroit que ton inventaire. Chaque étape
            affiche les ingrédients qu'elle utilise, les minuteurs se lancent depuis la recette et
            tes proches la suivent sur leur téléphone pendant que tu cuisines.
          </p>
          <SignupActions location="hero" />
        </div>
        <RecipeScreen />
      </section>

      <section className="border-y bg-card py-16 sm:py-24">
        <div className="page-width grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-5">
            <h2 className="text-4xl sm:text-5xl">Toutes tes recettes, en une recherche.</h2>
            <p className="text-lg text-muted-foreground">
              La bibliothèque présente tes recettes en fiches. Tu les retrouves par leur nom ou par
              un de leurs ingrédients, et tu les tries par date, de A à Z ou des plus rapides aux
              plus longues.
            </p>
            <ul className="flex flex-col gap-3.5">
              <Point swatch="sage">
                <strong>Une recherche par ingrédient</strong> retrouve toutes les recettes qui
                utilisent la courgette qu'il te reste.
              </Point>
              <Point swatch="mustard">
                <strong>Des notes</strong> gardent tes ajustements pour la prochaine fois.
              </Point>
              <Point swatch="cornflower">
                <strong>« Copier la recette »</strong> la met en texte pour l'envoyer à un proche.
              </Point>
            </ul>
          </div>
          <div className="flex flex-col gap-5">
            <h2 className="text-4xl sm:text-5xl">Les quantités dans chaque étape.</h2>
            <p className="text-lg text-muted-foreground">
              En écrivant une étape, tu y glisses les ingrédients qu'elle utilise. En cuisinant, tu
              lis « ajoute 200 g de farine » au lieu de remonter la liste les mains pleines de pâte.
            </p>
            <ul className="flex flex-col gap-3.5">
              <Point swatch="tomato">
                <strong>Un minuteur par étape</strong>, qui se lance d'un geste.
              </Point>
              <Point swatch="cinnamon">
                <strong>Un convertisseur</strong> passe des grammes aux millilitres ou aux
                cuillères, en tenant compte de la densité de la farine, du sucre ou du beurre fondu.
              </Point>
            </ul>
          </div>
        </div>
      </section>

      <section className="py-16 ruled sm:py-24">
        <div className="page-width flex flex-col gap-10 sm:gap-14">
          <div className="flex max-w-2xl flex-col gap-4">
            <h2 className="text-4xl sm:text-5xl">Un mode cuisine à suivre à plusieurs.</h2>
            <p className="text-lg text-muted-foreground">
              Le mode cuisine affiche la recette en plein écran, une étape à la fois. Tes proches le
              rejoignent en scannant un QR code ou en saisissant un code à six chiffres, sans créer
              de compte. Quand quelqu'un change d'étape ou lance un minuteur, tous les écrans
              suivent.
            </p>
          </div>
          <CookingDevices />
        </div>
      </section>

      <section className="border-y bg-card py-16 sm:py-20">
        <div className="page-width flex max-w-3xl flex-col gap-5">
          <h2 className="text-4xl sm:text-5xl">Ton assistant écrit la recette pour toi.</h2>
          <p className="text-lg text-muted-foreground">
            Relié à Claude ou à ChatGPT, Mon Garde-Manger reçoit les recettes que l'assistant écrit
            à partir d'une idée, d'un lien ou de la photo d'un livre. Il peut aussi te proposer un
            plat avec{' '}
            <Link route="features.expiry" className="font-medium text-primary hover:underline">
              ce qui arrive à péremption
            </Link>{' '}
            dans ton garde-manger.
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
          Commence par ta recette préférée.
        </h2>
        <SignupActions location="footer" />
      </section>
    </main>
  )
}
