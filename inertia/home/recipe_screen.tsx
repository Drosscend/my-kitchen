import { cn } from 'cn'

export function RecipeScreen({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'rounded-2xl border bg-card p-2 shadow-[0_30px_50px_-24px_rgb(41_35_30/0.45)] sm:p-3',
        className
      )}
    >
      <img
        src="/landing/recipe-desktop.webp"
        width={2560}
        height={1850}
        loading="lazy"
        alt="Recette de ratatouille : les ingrédients et leurs quantités surlignés dans le texte des étapes."
        className="w-full rounded-lg border"
      />
    </div>
  )
}
