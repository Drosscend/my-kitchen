import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { daysUntil } from '#core/dates';
import { CategoryMark } from '~/components/category_mark';
import { ExpiryChoice } from '~/components/expiry_choice';
import { ExpiryStamp } from '~/components/expiry_stamp';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';

type Dates = Record<string, string | null>;

interface FreshDatesProps {
	items: Pick<ShoppingItem, 'id' | 'name' | 'category' | 'state'>[];
	dates: Dates;
	onChange: (dates: Dates) => void;
}

/**
 * One product is open at a time, and dating it opens the next one.
 */
export function FreshDates({ items, dates, onChange }: FreshDatesProps) {
	const t = useTranslate();
	const { today } = usePage().props;
	const [openId, setOpenId] = useState(() => items.find((item) => !(item.id in dates))?.id ?? null);

	function date(id: string, expiresOn: string | null) {
		const next = { ...dates, [id]: expiresOn };
		onChange(next);
		setOpenId(items.find((item) => !(item.id in next))?.id ?? null);
	}

	return (
		<ul className="-mt-2 divide-y divide-dashed">
			{items.map((item) => (
				<li key={item.id} data-open={openId === item.id ? '' : undefined} className="data-open:pb-3">
					<button
						type="button"
						aria-expanded={openId === item.id}
						onClick={() => setOpenId(openId === item.id ? null : item.id)}
						className="flex min-h-12.5 w-full cursor-pointer items-center gap-3 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
					>
						<CategoryMark category={item.category} className="size-7" />
						<span className="min-w-0 flex-1 truncate text-[17px] font-semibold">{item.name}</span>
						<ExpiryStamp
							expiryStatus="ok"
							expiresOn={dates[item.id] ?? null}
							daysLeft={dates[item.id] ? daysUntil(dates[item.id] ?? today, today) : null}
						/>
					</button>
					{openId === item.id && (
						<ExpiryChoice
							label={t('shopping.store.expiry_of', { name: item.name })}
							state={item.state}
							expiresOn={dates[item.id] ?? null}
							onChange={(expiresOn) => date(item.id, expiresOn)}
						/>
					)}
				</li>
			))}
		</ul>
	);
}
