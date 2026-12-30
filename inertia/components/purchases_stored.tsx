import { Link } from '@adonisjs/inertia/react';
import { CheckIcon, ReceiptTextIcon, RefrigeratorIcon } from 'lucide-react';
import { useState } from 'react';
import { TripPaymentDialog } from '~/components/trip_payment_dialog';
import { Button } from '~/components/ui/button';
import { useMoneyFormat } from '~/lib/money';
import { type InventorySettings } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

interface PurchasesStoredProps {
	purchased: { tripId: string; count: number; payment?: { shop: string | null; total: number | null } };
	settings: InventorySettings;
	shops: string[];
}

export function PurchasesStored({ purchased, settings, shops }: PurchasesStoredProps) {
	const { tripId, count, payment } = purchased;
	const t = useTranslate();
	const household = useHousehold();
	const { money } = useMoneyFormat(settings.currency);
	const [isAsking, setAsking] = useState(settings.tracksPrices && !payment);
	const paid = [payment?.total && money(payment.total), payment?.shop].filter(Boolean).join(' · ');

	return (
		<output className="mb-8 flex flex-col items-center gap-4 rounded-xl border bg-card px-5 py-10 text-center">
			<span aria-hidden className="grid size-16 place-items-center rounded-full bg-sage-foreground text-white">
				<CheckIcon className="size-8" />
			</span>
			<span className="text-3xl leading-tight font-extrabold tracking-tight font-stretch-80%">
				{t('shopping.stored', { count })}
			</span>
			{paid && <span className="-mt-2 text-base text-muted-foreground">{paid}</span>}
			<Button
				size="lg"
				className="h-12 px-6 text-base"
				render={<Link route="inventory.index" routeParams={{ household: household.id }} />}
			>
				<RefrigeratorIcon data-icon="inline-start" />
				{t('shopping.see_pantry')}
			</Button>
			<Button
				variant="outline"
				size="lg"
				className="-mt-1 h-12 px-6 text-base"
				render={<Link route="spending.show" routeParams={{ household: household.id }} />}
			>
				<ReceiptTextIcon data-icon="inline-start" />
				{t('spending.my_purchases')}
			</Button>
			<TripPaymentDialog
				tripId={tripId}
				isJustStored
				settings={settings}
				shops={shops}
				open={isAsking}
				onDone={() => setAsking(false)}
			/>
		</output>
	);
}
