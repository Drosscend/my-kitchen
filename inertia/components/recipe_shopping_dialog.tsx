import { useRouter } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { ShoppingBasketIcon } from 'lucide-react';
import { useState } from 'react';
import { formatAmount } from '#core/text';
import { CheckRow } from '~/components/check_row';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { type RecipeShoppingIngredient } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

interface RecipeShoppingDialogProps {
	recipeId: string;
	ingredients: RecipeShoppingIngredient[];
}

function IngredientPicker({ recipeId, ingredients, onDone }: RecipeShoppingDialogProps & { onDone: () => void }) {
	const t = useTranslate();
	const { locale } = usePage().props;
	const household = useHousehold();
	const router = useRouter();
	const [processing, setProcessing] = useState(false);
	const [refs, setRefs] = useState(ingredients.filter(({ status }) => status === 'missing').map(({ ref }) => ref));

	function note({ status, amount, unit }: RecipeShoppingIngredient) {
		switch (status) {
			case 'listed':
				return t('shopping.listed');
			case 'in_stock':
				return t('shopping.stocked');
			case 'missing':
				return amount === null ? '' : `${formatAmount(amount, locale)} ${unit ?? ''}`;
		}
	}

	return (
		<>
			<ul className="-my-2 divide-y divide-dashed">
				{ingredients.map((ingredient) => (
					<li key={ingredient.ref} className="flex items-center gap-3 py-1">
						<CheckRow
							label={ingredient.name}
							checked={refs.includes(ingredient.ref)}
							onCheckedChange={(checked) =>
								setRefs((current) =>
									checked ? [...current, ingredient.ref] : current.filter((ref) => ref !== ingredient.ref),
								)
							}
						/>
						<span className="shrink-0 text-muted-foreground tabular-nums">{note(ingredient)}</span>
					</li>
				))}
			</ul>
			<Button
				size="lg"
				disabled={processing || refs.length === 0}
				onClick={() =>
					router.visit(
						{
							route: 'recipes.shopping.store',
							routeParams: { household: household.id, id: recipeId },
						},
						{
							preserveScroll: true,
							preserveState: true,
							data: { refs },
							onStart: () => setProcessing(true),
							onSuccess: (page) => page.flash.error || onDone(),
							onFinish: () => setProcessing(false),
						},
					)
				}
			>
				{refs.length > 0 ? t('shopping.add_count', { count: refs.length }) : t('common.add')}
			</Button>
		</>
	);
}

export function RecipeShoppingDialog(props: RecipeShoppingDialogProps) {
	const t = useTranslate();
	const [open, setOpen] = useState(false);

	return (
		<DialogSheet open={open} onOpenChange={setOpen}>
			<DialogTrigger
				render={
					<Button variant="outline" size="lg" className="mt-2 mb-3 w-full bg-card">
						<ShoppingBasketIcon data-icon="inline-start" />
						{t('inventory.add_to_shopping')}
					</Button>
				}
			/>
			<DialogSheetContent>
				<DialogHeader>
					<DialogTitle className="text-xl font-extrabold">{t('inventory.add_to_shopping')}</DialogTitle>
				</DialogHeader>
				<IngredientPicker {...props} onDone={() => setOpen(false)} />
			</DialogSheetContent>
		</DialogSheet>
	);
}
