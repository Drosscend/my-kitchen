import { ShoppingBasketIcon } from 'lucide-react';
import { useState } from 'react';
import { AmountField } from '~/components/amount_field';
import { AmountQuestion } from '~/components/amount_question';
import { StockChange } from '~/components/stock_change';
import { Button } from '~/components/ui/button';
import { amountOfChoice, choiceOf } from '~/lib/amount_choice';
import { type Catalog } from '~/lib/catalog';
import { useQuantityFormat } from '~/lib/quantities';
import { measureOf } from '~/lib/shopping_stock';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useShoppingItemActions } from '~/lib/use_shopping_item_actions';

interface PickFormProps {
	item: ShoppingItem;
	catalog: Catalog;
	onDone: () => void;
}

export function PickForm({ item, catalog, onDone }: PickFormProps) {
	const t = useTranslate();
	const format = useQuantityFormat();
	const { take, putBack } = useShoppingItemActions(item);
	const [choice, setChoice] = useState(() => choiceOf(item.taken ?? item.wanted ?? item.usualAmount));
	const taken = amountOfChoice(choice);

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				take(taken);
				onDone();
			}}
			data-picking
			className="flex flex-col gap-4"
		>
			<AmountQuestion kind="taken" />
			{item.wanted && (
				<p className="text-base text-muted-foreground">
					{t('shopping.i_wanted', { amount: format.short(item.wanted) })}
				</p>
			)}
			<AmountField choice={choice} catalog={catalog} measure={measureOf(item)} onChange={setChoice} />
			{!item.isHousehold && (
				<p className="flex items-center justify-center gap-3.5 rounded-lg bg-note-ok px-3 py-2.5 text-base text-sage-foreground">
					<span className="text-base font-semibold">{t('shopping.stock')}</span>
					<StockChange item={item} purchase={taken} />
				</p>
			)}
			<Button type="submit" size="lg" className="bg-sage-foreground hover:bg-sage-foreground/80">
				<ShoppingBasketIcon data-icon="inline-start" />
				{t(item.taken ? 'common.save' : 'shopping.put_in_basket')}
			</Button>
			{item.taken && (
				<Button
					variant="link"
					className="self-center"
					onClick={() => {
						putBack();
						onDone();
					}}
				>
					{t('shopping.put_back')}
				</Button>
			)}
		</form>
	);
}
