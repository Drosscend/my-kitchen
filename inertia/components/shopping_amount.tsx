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

export function ShoppingColumns() {
	const t = useTranslate();

	return (
		<span className="flex shrink-0 gap-(--column-gap) text-sm font-bold">
			<span className="w-(--amount-column) text-center text-primary">{t('shopping.columns.wanted')}</span>
			<span className="w-(--amount-column) text-center text-sage-foreground">{t('shopping.columns.taken')}</span>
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
			data-state={isToTake ? 'to-take' : kind}
			className="flex h-13 w-(--amount-column) min-w-0 shrink-0 rounded-lg data-[state=taken]:bg-sage-foreground data-[state=taken]:text-primary-foreground data-[state=to-take]:border-[1.5px] data-[state=to-take]:border-dashed data-[state=to-take]:border-sage data-[state=to-take]:text-sage-foreground data-[state=to-take]:hover:border-solid data-[state=to-take]:hover:bg-note-ok data-[state=wanted]:bg-note-low data-[state=wanted]:text-primary @shopping:h-11"
		>
			{!isToTake && (
				<Button
					variant="ghost"
					aria-label={t('common.fewer')}
					disabled={kind === 'wanted' && fewer <= 0}
					onClick={lower}
					className="hidden h-full w-10 hover:bg-foreground/10 hover:text-current @shopping:inline-flex"
				>
					<MinusIcon />
				</Button>
			)}
			<button
				ref={value}
				type="button"
				onClick={() => (isToTake && item.wanted && !usesTouch() ? take(item.wanted) : onOpen())}
				className="flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center rounded-lg leading-tight tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50 @shopping:flex-row @shopping:gap-1"
			>
				{isToTake ? (
					<>
						<ShoppingBasketIcon aria-hidden className="size-5" />
						<span className="font-semibold @max-shopping:sr-only @shopping:ml-1">{t('shopping.take')}</span>
					</>
				) : (
					<>
						<b className="text-xl @shopping:text-lg">{count}</b>{' '}
						<span className="text-xs @shopping:text-sm">{unit}</span>
					</>
				)}
			</button>
			{!isToTake && (
				<Button
					variant="ghost"
					aria-label={t('common.more')}
					onClick={raise}
					className="hidden h-full w-10 hover:bg-foreground/10 hover:text-current @shopping:inline-flex"
				>
					<PlusIcon />
				</Button>
			)}
		</fieldset>
	);
}
