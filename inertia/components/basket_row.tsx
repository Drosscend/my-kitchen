import { useState } from 'react';
import { PickDialog } from '~/components/pick_dialog';
import { Checkbox } from '~/components/ui/checkbox';
import { type Catalog } from '~/lib/catalog';
import { useQuantityFormat } from '~/lib/quantities';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useShoppingItemActions } from '~/lib/use_shopping_item_actions';

export function BasketRow({ item, catalog }: { item: ShoppingItem; catalog: Catalog }) {
	const t = useTranslate();
	const format = useQuantityFormat();
	const { putBack } = useShoppingItemActions(item);
	const [isEditing, setEditing] = useState(false);
	const taken = item.taken && format.short(item.taken);
	const wanted = item.wanted && format.short(item.wanted);

	return (
		<li data-folded={item.taken ? undefined : ''} className="foldable">
			<div className="min-h-0 overflow-hidden">
				<div className="flex items-center gap-1 border-t border-sage/40">
					<label className="-ml-2 grid size-11 shrink-0 cursor-pointer place-items-center">
						<Checkbox
							checked={item.taken !== null}
							onCheckedChange={putBack}
							className="size-7 cursor-pointer rounded-full border-0 shadow-none data-checked:bg-sage-foreground"
						/>
						<span className="sr-only">{t('shopping.put_back', { name: item.name })}</span>
					</label>
					<button
						type="button"
						onClick={() => setEditing(true)}
						className="min-h-15 min-w-0 flex-1 cursor-pointer rounded-md py-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
					>
						<span className="block truncate text-[17px] leading-snug font-semibold">{item.name}</span>
						<span className="flex flex-wrap gap-x-1.5 text-[15px] text-muted-foreground">
							{taken && (
								<span className="font-semibold text-sage-foreground">{t('shopping.picked', { amount: taken })}</span>
							)}
							{taken && wanted && taken !== wanted && (
								<>
									<span aria-hidden>·</span>
									<span>{t('shopping.instead_of', { amount: wanted })}</span>
								</>
							)}
						</span>
					</button>
				</div>
			</div>
			<PickDialog item={item} catalog={catalog} open={isEditing} onOpenChange={setEditing} />
		</li>
	);
}
