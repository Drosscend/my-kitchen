import { ShopMark } from '~/components/shop_mark';
import { Stamp } from '~/components/stamp';
import { useDateFormat } from '~/lib/dates';
import { type ShoppingPrices, usePriceFormat } from '~/lib/prices';
import { useTranslate } from '~/lib/translate';

export function ShopPrices({ prices }: { prices: Omit<ShoppingPrices['items'][number], 'itemId'> }) {
	const t = useTranslate();
	const dates = useDateFormat();
	const { perUnit } = usePriceFormat(prices);

	return (
		<section>
			<h3 className="text-base font-bold">{t('prices.by_shop')}</h3>
			<ul className="divide-y divide-dashed">
				{prices.shops.map(({ shop, boughtOn, cents, isCheapest }) => (
					<li key={shop} className="flex min-h-14 items-center gap-3">
						<ShopMark shop={shop} />
						<span className="min-w-0 flex-1">
							<span className="block truncate text-base font-semibold">{shop}</span>
							<span className="block text-muted-foreground">{dates.day(boughtOn)}</span>
						</span>
						{isCheapest && <Stamp tone="ok">{t('prices.cheapest')}</Stamp>}
						<b className="shrink-0 text-base tabular-nums">{perUnit(cents)}</b>
					</li>
				))}
			</ul>
		</section>
	);
}
