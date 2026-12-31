import { Link } from '@adonisjs/inertia/react';
import { ChevronRightIcon } from 'lucide-react';
import { ShopMark } from '~/components/shop_mark';
import { ShopName } from '~/components/shop_name';
import { useDateFormat } from '~/lib/dates';
import { type ReceiptToCheck } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

export function ReceiptsToCheck({ receipts }: { receipts: ReceiptToCheck[] }) {
	const t = useTranslate();
	const household = useHousehold();
	const dates = useDateFormat();

	if (receipts.length === 0) {
		return null;
	}

	return (
		<section className="mb-6 rounded-[14px] border border-warning bg-note-soon px-4 pt-4 pb-1 sm:px-6">
			<h2 className="mb-1 text-xl">{t('receipts.to_check', { count: receipts.length })}</h2>
			<ul className="divide-y divide-dashed divide-warning/50">
				{receipts.map((receipt) => (
					<li key={receipt.id}>
						<Link
							route="receipts.show"
							routeParams={{ household: household.id, id: receipt.id }}
							className="flex min-h-14 items-center gap-3 rounded-md py-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
						>
							<ShopMark name={receipt.shop?.name} />
							<span className="min-w-0 flex-1">
								<span className="block text-base leading-snug font-semibold">
									<ShopName shop={receipt.shop} />
								</span>
								<span className="block text-warning-foreground">
									{dates.day(receipt.boughtOn)} · {t('spending.item_count', { count: receipt.lineCount })}
								</span>
							</span>
							<ChevronRightIcon aria-hidden className="size-4.5 shrink-0" />
						</Link>
					</li>
				))}
			</ul>
		</section>
	);
}
