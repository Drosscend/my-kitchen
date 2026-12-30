import { ShopMark } from '~/components/shop_mark';
import { type ShoppingPrices, usePriceFormat } from '~/lib/prices';

export function ShopPrices({ prices }: { prices: ShoppingPrices['items'][number] }) {
	const { perUnit } = usePriceFormat(prices);

	return (
		<ul className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg bg-note-ok px-3 py-2.5">
			{prices.shops.map(({ shop, cents, isCheapest }) => (
				<li
					key={shop}
					data-cheapest={isCheapest ? '' : undefined}
					className="flex items-center gap-2.5 text-base tabular-nums data-cheapest:font-bold data-cheapest:text-sage-foreground"
				>
					<ShopMark shop={shop} className="size-8" />
					<span className="sr-only">{shop}</span>
					{perUnit(cents)}
				</li>
			))}
		</ul>
	);
}
