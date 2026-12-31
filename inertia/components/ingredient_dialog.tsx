import { useId, useState } from 'react';
import { AlertSheetContent } from '~/components/alert_sheet';
import { BatchForm } from '~/components/batch_form';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { IngredientOverview } from '~/components/ingredient_overview';
import { ProductForm } from '~/components/product_form';
import { StockForm } from '~/components/stock_form';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '~/components/ui/alert-dialog';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { type Batch, type Catalog, type Ingredient } from '~/lib/catalog';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';

type View = { name: 'overview'; isSaved: boolean } | { name: 'product' | 'stock' } | { name: 'batch'; id: Batch['id'] };

const OVERVIEW: View = { name: 'overview', isSaved: false };

interface IngredientDialogProps {
	ingredient: Ingredient;
	catalog: Catalog;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function IngredientDialog({ ingredient, catalog, open, onOpenChange }: IngredientDialogProps) {
	const t = useTranslate();
	const format = useQuantityFormat();
	const formId = useId();
	const [view, setView] = useState(OVERVIEW);
	const [isDirty, setDirty] = useState(false);
	const [isAsking, setAsking] = useState(false);
	const batch = view.name === 'batch' ? ingredient.batches.find(({ id }) => id === view.id) : undefined;

	function show(next: View) {
		setDirty(false);
		setView(next);
	}

	const form = {
		ingredient,
		formId,
		onDirtyChange: setDirty,
		onCancel: () => show(OVERVIEW),
		onSaved: () => show({ name: 'overview', isSaved: true }),
	};

	function content() {
		if (view.name === 'product') {
			return { title: t('inventory.edit_product'), body: <ProductForm {...form} catalog={catalog} /> };
		}

		if (view.name === 'stock') {
			return { title: t('inventory.add_stock'), body: <StockForm {...form} catalog={catalog} /> };
		}

		if (batch) {
			return {
				title: format.amount(batch),
				body: <BatchForm {...form} batch={batch} catalog={catalog} onRemoved={() => onOpenChange(false)} />,
			};
		}

		return {
			title: ingredient.name,
			body: (
				<IngredientOverview
					ingredient={ingredient}
					isSaved={view.name === 'overview' && view.isSaved}
					onEditProduct={() => show({ name: 'product' })}
					onAddStock={() => show({ name: 'stock' })}
					onEditBatch={(id) => show({ name: 'batch', id })}
					onDone={() => onOpenChange(false)}
				/>
			),
		};
	}

	const { title, body } = content();

	return (
		<DialogSheet
			open={open}
			onOpenChange={(isOpen, details) => {
				if (!isOpen && isDirty) {
					details.cancel();
					setAsking(true);
				} else {
					onOpenChange(isOpen);
				}
			}}
			onOpenChangeComplete={(isOpen) => isOpen || show(OVERVIEW)}
		>
			<DialogSheetContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="pr-8 text-xl font-extrabold">{title}</DialogTitle>
				</DialogHeader>
				{body}
				<AlertDialog open={isAsking} onOpenChange={setAsking}>
					<AlertSheetContent initialFocus="[type=submit]">
						<AlertDialogHeader className="place-items-start text-left">
							<AlertDialogTitle className="text-xl font-extrabold">{t('inventory.unsaved')}</AlertDialogTitle>
						</AlertDialogHeader>
						<AlertDialogFooter>
							<AlertDialogAction
								variant="outline"
								size="lg"
								onClick={() => {
									setAsking(false);
									onOpenChange(false);
								}}
							>
								{t('inventory.discard')}
							</AlertDialogAction>
							<AlertDialogAction type="submit" form={formId} size="lg" onClick={() => setAsking(false)}>
								{t('common.save')}
							</AlertDialogAction>
						</AlertDialogFooter>
					</AlertSheetContent>
				</AlertDialog>
			</DialogSheetContent>
		</DialogSheet>
	);
}
