import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '~/components/ui/button'
import { type Catalog, type Ingredient } from '~/inventory/catalog'
import { IngredientDialog } from '~/inventory/ingredient_dialog'
import { StickyNote } from '~/inventory/sticky_note'

function UrgentNote({ ingredient, catalog }: { ingredient: Ingredient; catalog: Catalog }) {
  const [isDialogOpen, setDialogOpen] = useState(false)

  return (
    <StickyNote
      ingredient={ingredient}
      className="w-40 shrink-0 snap-start transition-transform has-[button:active]:scale-[0.97] sm:w-53 nth-[4n+1]:-rotate-2 nth-[4n+2]:rotate-[1.5deg] nth-[4n+3]:-rotate-1 nth-[4n]:rotate-2"
    >
      <button
        type="button"
        onClick={() => setDialogOpen(true)}
        aria-label={`Modifier ${ingredient.name}`}
        className="absolute inset-0 cursor-pointer rounded-[inherit] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      <IngredientDialog
        ingredient={ingredient}
        catalog={catalog}
        open={isDialogOpen}
        onOpenChange={setDialogOpen}
      />
    </StickyNote>
  )
}

/**
 * The ingredients to eat first, most urgent on the left.
 */
export function UrgentShelf({
  ingredients,
  catalog,
}: {
  ingredients: Ingredient[]
  catalog: Catalog
}) {
  const shelf = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ isAtStart: true, isAtEnd: true })
  const urgent = ingredients
    .filter((ingredient) => ingredient.isUrgent)
    .sort((a, b) => b.urgency - a.urgency || (a.daysLeft ?? 0) - (b.daysLeft ?? 0))

  if (urgent.length === 0) {
    return null
  }

  function measure(list: HTMLUListElement) {
    const isAtStart = list.scrollLeft <= 1
    const isAtEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1

    setEdges((current) =>
      current.isAtStart === isAtStart && current.isAtEnd === isAtEnd
        ? current
        : { isAtStart, isAtEnd }
    )
  }

  function attach(list: HTMLUListElement | null) {
    shelf.current = list

    if (list) {
      measure(list)
    }
  }

  function scroll(direction: 1 | -1) {
    const list = shelf.current
    list?.scrollBy({ left: direction * list.clientWidth * 0.9, behavior: 'smooth' })
  }

  return (
    <section aria-labelledby="urgent-title" className="mb-5 sm:mb-6">
      <div className="mb-1 flex items-center justify-between gap-4">
        <h2 id="urgent-title" className="text-xl">
          À consommer vite
        </h2>
        <div className="hidden gap-1.5 sm:flex">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Post-its précédents"
            disabled={edges.isAtStart}
            onClick={() => scroll(-1)}
            className="bg-card"
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Post-its suivants"
            disabled={edges.isAtEnd}
            onClick={() => scroll(1)}
            className="bg-card"
          >
            <ChevronRightIcon />
          </Button>
        </div>
      </div>
      <ul
        ref={attach}
        onScroll={(event) => measure(event.currentTarget)}
        className="-mx-4 flex snap-x scroll-px-4 gap-3.5 overflow-x-auto px-4 pt-4 pb-5 [scrollbar-width:none] sm:mx-0 sm:gap-4.5 sm:scroll-px-1 sm:px-1"
      >
        {urgent.map((ingredient) => (
          <UrgentNote key={ingredient.id} ingredient={ingredient} catalog={catalog} />
        ))}
      </ul>
    </section>
  )
}
