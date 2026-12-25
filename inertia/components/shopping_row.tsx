import { useRouter } from '@adonisjs/inertia/react';
import { XIcon } from 'lucide-react';
import { useState } from 'react';
import { ItemDialog } from '~/components/item_dialog';
import { Button } from '~/components/ui/button';
import { Checkbox } from '~/components/ui/checkbox';
import { type Catalog } from '~/lib/catalog';
import { useQuantityFormat } from '~/lib/quantities';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useBasketToggle } from '~/lib/use_basket_toggle';
import { useHousehold } from '~/lib/use_household';

interface ShoppingRowProps {
	item: ShoppingItem;
	catalog: Catalog;
	isShown: boolean;
	isJustAdded?: boolean;
}

function scrollToRow(row: HTMLLIElement | null) {
	row?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

export function ShoppingRow({ item, catalog, isShown, isJustAdded = false }: ShoppingRowProps) {
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();
	const toggle = useBasketToggle(item);
	const format = useQuantityFormat();
	const [isEditing, setEditing] = useState(false);

	return (
		<li
			ref={isJustAdded ? scrollToRow : undefined}
			data-folded={isShown ? undefined : ''}
			data-just-added={isJustAdded ? '' : undefined}
			className="foldable rounded-md px-2 data-just-added:animate-just-added"
		>
			<div className="min-h-0 overflow-hidden">
				<div className="flex items-center gap-2 border-t border-dashed">
					<label className="flex min-h-13 min-w-0 flex-1 cursor-pointer items-center gap-3.5">
						<Checkbox
							checked={item.isInBasket}
							onCheckedChange={toggle}
							className="size-6.5 cursor-pointer rounded-full border-2 shadow-none transition-colors duration-200 hover:border-primary"
						/>
						<span className="truncate text-[17px] font-semibold transition-colors duration-200 peer-data-checked:text-muted-foreground peer-data-checked:line-through">
							{item.name}
						</span>
					</label>
					<Button
						variant="secondary"
						size="sm"
						aria-label={t('common.edit_name', { name: item.name })}
						onClick={() => setEditing(true)}
						className="rounded-full bg-muted px-3 text-muted-foreground tabular-nums hover:text-foreground"
					>
						{format.toBuy(item.quantity, item.unit)}
					</Button>
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label={t('shopping.remove_item', { name: item.name })}
						onClick={() =>
							router.visit(
								{
									route: 'shopping.destroy',
									routeParams: { household: household.id, id: item.id },
								},
								{ preserveScroll: true, preserveState: true },
							)
						}
						className="rounded-full text-muted-foreground hover:text-destructive"
					>
						<XIcon />
					</Button>
				</div>
			</div>
			<ItemDialog item={item} catalog={catalog} open={isEditing} onOpenChange={setEditing} />
		</li>
	);
}
