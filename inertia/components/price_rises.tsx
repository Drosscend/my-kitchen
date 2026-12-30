import { type Data } from '@generated/data';
import { useDateFormat } from '~/lib/dates';
import { useMoneyFormat } from '~/lib/money';
import { useTranslate } from '~/lib/translate';

type TripItem = Data.Inventory.ShoppingTrip['items'][number];

export function PriceRises({ items, currency }: { items: TripItem[]; currency: string }) {
	const t = useTranslate();
	const dates = useDateFormat();
	const { money } = useMoneyFormat(currency);
	const risen = new Map(items.flatMap(({ name, rise }) => (rise ? [[name, rise] as const] : [])));

	if (risen.size === 0) {
		return null;
	}

	return (
		<section className="relative mb-6 rounded-[4px_4px_14px_4px] bg-note-soon px-4 pt-5 pb-4 shadow-[0_1px_0_rgb(41_35_30/0.07),0_12px_22px_-14px_rgb(74_55_40/0.55)] sm:px-6">
			<span aria-hidden data-swatch="mustard" className="absolute -top-2.25 left-1/2 size-5 -translate-x-1/2 magnet" />
			<h2 className="mb-2 text-xl">{t('prices.risen')}</h2>
			<ul className="flex flex-col gap-1.5 text-base">
				{[...risen].map(([name, { cents, previousCents, previousOn, percent }]) => (
					<li key={name}>
						{t('prices.rise', {
							name,
							price: money(cents),
							previous: money(previousCents),
							day: dates.day(previousOn),
							percent,
						})}
					</li>
				))}
			</ul>
		</section>
	);
}
