import { Head } from '@inertiajs/react';
import { ReceiptTextIcon } from 'lucide-react';
import { type Data } from '@generated/data';
import { Page } from '~/components/page';
import { PurchaseViews } from '~/components/purchase_views';
import { ReceiptsToCheck } from '~/components/receipts_to_check';
import { ScanReceipt } from '~/components/scan_receipt';
import { ShoppingHeader } from '~/components/shopping_header';
import { TripList } from '~/components/trip_list';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '~/components/ui/empty';
import { useDateFormat } from '~/lib/dates';
import { useMoneyFormat } from '~/lib/money';
import { type ReceiptToCheck } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useInventorySettings } from '~/lib/use_inventory_settings';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	months: Data.Inventory.TripMonth[];
	canScan: boolean;
	receipts: ReceiptToCheck[];
}>;

export default function Purchases({ months, canScan, receipts }: PageProps) {
	const t = useTranslate();
	const dates = useDateFormat();
	const settings = useInventorySettings();
	const { money } = useMoneyFormat(settings.currency);

	return (
		<>
			<Head title={t('spending.trips')} />
			<Page>
				<ShoppingHeader current="purchases" receiptCount={receipts.length} />
				<ReceiptsToCheck receipts={receipts} />
				<PurchaseViews current="trips" />
				{canScan && <ScanReceipt className="mb-5 max-sm:w-full">{t('receipts.scan')}</ScanReceipt>}
				{months.length === 0 && (
					<Empty className="rounded-xl border bg-card">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<ReceiptTextIcon />
							</EmptyMedia>
							<EmptyTitle>{t('spending.no_purchase')}</EmptyTitle>
						</EmptyHeader>
					</Empty>
				)}
				<div className="flex flex-col gap-5.5">
					{months.map(({ month, total, trips }) => (
						<section key={month} className="rounded-xl border bg-card px-4 pt-4 pb-1 sm:px-6">
							<div className="flex items-baseline justify-between gap-3">
								<h2 className="text-xl">{dates.month(month)}</h2>
								{settings.tracksPrices && total > 0 && <b className="text-lg tabular-nums">{money(total)}</b>}
							</div>
							<TripList trips={trips} />
						</section>
					))}
				</div>
			</Page>
		</>
	);
}
