import { categoryIcon } from '~/components/option_icons';
import { Button } from '~/components/ui/button';
import { type Product } from '~/lib/product';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';

interface ProductSummaryProps {
	product: Product;
	state: string;
	isEditing: boolean;
	onToggleEditing: () => void;
}

export function ProductSummary({ product, state, isEditing, onToggleEditing }: ProductSummaryProps) {
	const format = useQuantityFormat();
	const t = useTranslate();
	const { ingredient } = product;
	const stateName = t(`catalog.states.${state}`);

	function stock() {
		if (!ingredient) {
			return stateName;
		}

		return ingredient.quantity > 0
			? t('inventory.state_in_stock', {
					state: stateName,
					amount: format.withUnit(ingredient.quantity, ingredient.unit),
				})
			: t('inventory.state_out_of_stock', { state: stateName });
	}

	return (
		<div className="flex items-center gap-2.5">
			{categoryIcon(product.category)}
			<p className="min-w-0 flex-1">
				<span className="font-semibold">{t(`catalog.categories.${product.category}`)}</span>
				<span className="block text-muted-foreground">{stock()}</span>
			</p>
			<Button variant="link" aria-expanded={isEditing} onClick={onToggleEditing}>
				{t('common.edit')}
			</Button>
		</div>
	);
}
