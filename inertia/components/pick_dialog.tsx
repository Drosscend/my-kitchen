import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { PickForm } from '~/components/pick_form';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { type Catalog } from '~/lib/catalog';
import { type ShoppingItem } from '~/lib/shopping_types';

interface PickDialogProps {
	item: ShoppingItem;
	catalog: Catalog;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function PickDialog({ item, catalog, open, onOpenChange }: PickDialogProps) {
	return (
		<DialogSheet open={open} onOpenChange={onOpenChange}>
			<DialogSheetContent>
				<DialogHeader>
					<DialogTitle className="pr-8 text-xl font-extrabold">{item.name}</DialogTitle>
				</DialogHeader>
				<PickForm item={item} catalog={catalog} onDone={() => onOpenChange(false)} />
			</DialogSheetContent>
		</DialogSheet>
	);
}
