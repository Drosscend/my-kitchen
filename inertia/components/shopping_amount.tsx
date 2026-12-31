import { MinusIcon, PlusIcon, ShoppingBasketIcon } from 'lucide-react';
import { useRef } from 'react';
import { roundQuantity } from '#core/quantity';
import { Button } from '~/components/ui/button';
import { useQuantityFormat } from '~/lib/quantities';
import { type ShoppingItem } from '~/lib/shopping_types';
import { stockStep } from '~/lib/stock_step';
import { usesTouch } from '~/lib/touch';
import { useTranslate } from '~/lib/translate';
import { useShoppingItemActions } from '~/lib/use_shopping_item_actions';

/**
 * The names of the cells of `ShoppingAmount`, above them.
 */
export function ShoppingColumns() {
	const t = useTranslate();

	return (
		<span className="flex shrink-0 gap-1.5 text-sm font-bold @2xl:gap-4">
			<span className="w-14.5 text-center text-primary @2xl:w-38">{t('shopping.columns.wanted')}</span>
			<span className="w-14.5 text-center text-sage-foreground @2xl:w-38">{t('shopping.columns.taken')}</span>
		</span>
	);
}

interface ShoppingAmountProps {
	item: ShoppingItem;
	kind: 'wanted' | 'taken';
	onOpen: () => void;
}

export function ShoppingAmount({ item, kind, onOpen }: ShoppingAmountProps) {
	const t = useTranslate();
	const format = useQuantityFormat();
	const { change, take, putBack } = useShoppingItemActions(item);
	const value = useRef<HTMLButtonElement>(null);
	const amount = item[kind];
	const isToTake = kind === 'taken' && amount === null;
	const [count, unit] = amount ? format.short(amount).split(' ') : ['?'];
	const fewer = amount ? roundQuantity(amount.quantity - stockStep(amount, 'minus')) : 0;

	function lower() {
		if (amount && fewer > 0) {
			change({ [kind]: { ...amount, quantity: fewer } });
		} else {
			putBack();
			value.current?.focus();
		}
	}

	function raise() {
		change({
			[kind]: amount
				? { ...amount, quantity: roundQuantity(amount.quantity + stockStep(amount, 'plus')) }
				: item.usualAmount,
		});
	}

	return (
		<fieldset
			aria-label={t(`shopping.${kind}_of`, { name: item.name })}
			data-kind={kind}
			data-to-take={isToTake ? '' : undefined}
			className="flex h-13 w-14.5 min-w-0 shrink-0 rounded-lg bg-note-low text-primary data-to-take:border-[1.5px] data-to-take:border-dashed data-to-take:border-sage data-to-take:bg-transparent data-to-take:text-sage-foreground data-to-take:hover:border-solid data-to-take:hover:bg-note-ok data-[kind=taken]:not-data-to-take:bg-sage-foreground data-[kind=taken]:not-data-to-take:text-primary-foreground @2xl:h-11 @2xl:w-38"
		>
			{!isToTake && (
				<Button
					variant="ghost"
					aria-label={t('common.fewer')}
					disabled={kind === 'wanted' && fewer <= 0}
					onClick={lower}
					className="hidden h-full w-10 hover:bg-foreground/10 hover:text-current @2xl:inline-flex"
				>
					<MinusIcon />
				</Button>
			)}
			<button
				ref={value}
				type="button"
				onClick={() => (isToTake && item.wanted && !usesTouch() ? take(item.wanted) : onOpen())}
				className="flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center rounded-lg leading-tight tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50 @2xl:flex-row @2xl:gap-1"
			>
				{isToTake ? (
					<>
						<ShoppingBasketIcon aria-hidden className="size-5" />
						<span className="font-semibold @max-2xl:sr-only @2xl:ml-1">{t('shopping.take')}</span>
					</>
				) : (
					<>
						<b className="text-xl @2xl:text-lg">{count}</b> <span className="text-xs @2xl:text-sm">{unit}</span>
					</>
				)}
			</button>
			{!isToTake && (
				<Button
					variant="ghost"
					aria-label={t('common.more')}
					onClick={raise}
					className="hidden h-full w-10 hover:bg-foreground/10 hover:text-current @2xl:inline-flex"
				>
					<PlusIcon />
				</Button>
			)}
		</fieldset>
	);
}
