import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { IngredientDialog } from '~/components/ingredient_dialog';
import { StickyNote } from '~/components/sticky_note';
import { Button } from '~/components/ui/button';
import { type Catalog, type Ingredient } from '~/lib/catalog';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';

function UrgentNote({ ingredient, catalog }: { ingredient: Ingredient; catalog: Catalog }) {
	const t = useTranslate();
	const format = useQuantityFormat();
	const [isDialogOpen, setDialogOpen] = useState(false);

	return (
		<StickyNote
			ingredient={ingredient}
			amount={format.withUnit(ingredient.quantity, ingredient.unit)}
			className="w-40 shrink-0 snap-start transition-transform has-[button:active]:scale-[0.97] nth-[4n]:rotate-2 nth-[4n+1]:-rotate-2 nth-[4n+2]:rotate-[1.5deg] nth-[4n+3]:-rotate-1 sm:w-53"
		>
			<button
				type="button"
				onClick={() => setDialogOpen(true)}
				aria-label={t('common.edit_name', { name: ingredient.name })}
				className="absolute inset-0 cursor-pointer rounded-[inherit] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
			/>
			<IngredientDialog ingredient={ingredient} catalog={catalog} open={isDialogOpen} onOpenChange={setDialogOpen} />
		</StickyNote>
	);
}

export function UrgentShelf({ ingredients, catalog }: { ingredients: Ingredient[]; catalog: Catalog }) {
	const t = useTranslate();
	const shelf = useRef<HTMLUListElement>(null);
	const [edges, setEdges] = useState({ isAtStart: true, isAtEnd: true });

	const urgent = ingredients
		.filter((ingredient) => ingredient.isUrgent)
		.sort((a, b) => b.urgency - a.urgency || (a.daysLeft ?? 0) - (b.daysLeft ?? 0));

	if (urgent.length === 0) {
		return null;
	}

	function measure(list: HTMLUListElement) {
		const isAtStart = list.scrollLeft <= 1;
		const isAtEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;

		setEdges((current) =>
			current.isAtStart === isAtStart && current.isAtEnd === isAtEnd ? current : { isAtStart, isAtEnd },
		);
	}

	function attach(list: HTMLUListElement) {
		shelf.current = list;
		const resizes = new ResizeObserver(() => measure(list));
		const notes = new MutationObserver(() => measure(list));
		resizes.observe(list);
		notes.observe(list, { childList: true });

		return () => {
			resizes.disconnect();
			notes.disconnect();
		};
	}

	function scroll(direction: 1 | -1) {
		const list = shelf.current;
		list?.scrollBy({ left: direction * list.clientWidth * 0.9, behavior: 'smooth' });
	}

	return (
		<section aria-labelledby="urgent-title" className="mb-5 sm:mb-6">
			<div className="mb-1 flex items-center justify-between gap-4">
				<h2 id="urgent-title" className="text-xl">
					{t('inventory.expiring')}
				</h2>
				<div className="hidden gap-1.5 sm:flex">
					<Button
						variant="outline"
						size="icon-sm"
						aria-label={t('inventory.previous_notes')}
						disabled={edges.isAtStart}
						onClick={() => scroll(-1)}
						className="bg-card"
					>
						<ChevronLeftIcon />
					</Button>
					<Button
						variant="outline"
						size="icon-sm"
						aria-label={t('inventory.next_notes')}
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
				className="-mx-4 flex snap-x scroll-px-4 [scrollbar-width:none] gap-3.5 overflow-x-auto px-4 pt-4 pb-5 sm:mx-0 sm:scroll-px-1 sm:gap-4.5 sm:px-1"
			>
				{urgent.map((ingredient) => (
					<UrgentNote key={ingredient.id} ingredient={ingredient} catalog={catalog} />
				))}
			</ul>
		</section>
	);
}
