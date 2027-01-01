import { categoryIcon } from '~/components/option_icons';
import { Button } from '~/components/ui/button';
import { canExpire } from '~/lib/catalog';
import { type Product } from '~/lib/product';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';

interface ProductSummaryProps {
	product: Product;
	onEdit: () => void;
}

export function ProductSummary({ product, onEdit }: ProductSummaryProps) {
	const format = useQuantityFormat();
	const t = useTranslate();
	const { ingredient } = product;

	const state = t(
		canExpire(product.category) ? `catalog.states.${product.state}` : `catalog.categories.${product.category}`,
	);

	function stock() {
		if (!ingredient) {
			return state;
		}

		return ingredient.quantity > 0
			? t('inventory.state_in_stock', { state, amount: format.stock(ingredient) })
			: t('inventory.state_out_of_stock', { state });
	}

	return (
		<div className="flex items-center gap-2.5">
			{categoryIcon(product.category)}
			<p className="min-w-0 flex-1">
				<span className="block truncate text-base font-semibold">{product.name}</span>
				<span className="block text-muted-foreground">{stock()}</span>
			</p>
			<Button variant="link" onClick={onEdit}>
				{t('common.edit')}
			</Button>
		</div>
	);
}
