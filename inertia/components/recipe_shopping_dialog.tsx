import { useRouter } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { ShoppingBasketIcon } from 'lucide-react';
import { useState } from 'react';
import { formatAmount } from '#core/text';
import { CheckRow } from '~/components/check_row';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { Stamp } from '~/components/stamp';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { type RecipePantryIngredient } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

interface RecipeShoppingDialogProps {
	recipeId: string;
	ingredients: RecipePantryIngredient[];
}

function IngredientPicker({ recipeId, ingredients, onDone }: RecipeShoppingDialogProps & { onDone: () => void }) {
	const t = useTranslate();
	const { locale } = usePage().props;
	const household = useHousehold();
	const router = useRouter();
	const [processing, setProcessing] = useState(false);

	const [refs, setRefs] = useState(
		ingredients.filter(({ isInStock, isListed }) => isInStock === false && !isListed).map(({ ref }) => ref),
	);

	return (
		<>
			<ul className="-my-2 min-w-0 divide-y divide-dashed">
				{ingredients.map(({ ref, name, amount, unit, product, isSuggested, isInStock, isListed }) => {
					const label = product && !isSuggested ? product.name : name;

					return (
						<li key={ref} className="flex min-h-12 items-center gap-3 py-1">
							{isListed ? (
								<span className="flex min-w-0 flex-1 items-center gap-2.5">
									<ShoppingBasketIcon aria-hidden className="size-5 shrink-0 text-sage-foreground" />
									<span className="min-w-0">
										<span className="block truncate text-[15px] font-semibold">{label}</span>
										<span className="block text-sage-foreground">{t('shopping.already_in_list')}</span>
									</span>
								</span>
							) : (
								<CheckRow
									label={label}
									checked={refs.includes(ref)}
									onCheckedChange={(checked) =>
										setRefs((current) => (checked ? [...current, ref] : current.filter((item) => item !== ref)))
									}
								/>
							)}
							{!isListed && isInStock && <Stamp tone="ok">{t('recipes.in_stock')}</Stamp>}
							{amount !== null && (
								<span className="shrink-0 text-muted-foreground tabular-nums">
									{formatAmount(amount, locale)} {unit}
								</span>
							)}
						</li>
					);
				})}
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
