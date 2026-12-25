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

	return (
		<div className="flex items-center gap-2.5">
			{categoryIcon(product.category)}
			<p className="min-w-0 flex-1">
				<span className="font-semibold">{t(`catalog.categories.${product.category}`)}</span>
				<span className="block text-muted-foreground">
					{t(`catalog.states.${state}`)}
					{ingredient &&
						(ingredient.quantity > 0
							? `, ${format.withUnit(ingredient.quantity, ingredient.unit)} en stock`
							: ', épuisé')}
				</span>
			</p>
			<Button variant="link" aria-expanded={isEditing} onClick={onToggleEditing}>
				Modifier
			</Button>
		</div>
	);
}
