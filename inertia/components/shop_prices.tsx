import { ShopMark } from '~/components/shop_mark';
import { ShopName } from '~/components/shop_name';
import { Stamp } from '~/components/stamp';
import { useDateFormat } from '~/lib/dates';
import { type ShoppingPrices, usePriceFormat } from '~/lib/prices';
import { shopLabel } from '~/lib/shop';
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
					<li key={shopLabel(shop)} className="flex min-h-14 items-center gap-3 py-1.5">
						<ShopMark name={shop.name} />
						<span className="min-w-0 flex-1">
							<span className="block text-base leading-snug font-semibold">
								<ShopName shop={shop} />
							</span>
							<span className="block text-muted-foreground">{dates.day(boughtOn)}</span>
						</span>
						<span className="flex shrink-0 flex-col items-end gap-1">
							<b className="text-base tabular-nums">{perUnit(cents)}</b>
							{isCheapest && <Stamp tone="ok">{t('prices.cheapest')}</Stamp>}
						</span>
					</li>
				))}
			</ul>
		</section>
	);
}
