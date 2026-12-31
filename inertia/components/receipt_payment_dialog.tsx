import { usePage } from '@inertiajs/react';
import { CheckIcon } from 'lucide-react';
import { useState } from 'react';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { TextField } from '~/components/form_field';
import { MoneyField } from '~/components/money_field';
import { ShopField } from '~/components/shop_field';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { parseMoney, useMoneyFormat } from '~/lib/money';
import { shopChoiceOf, shopLabel, shopOfChoice } from '~/lib/shop';
import { type Receipt, type Shop } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useInventorySettings } from '~/lib/use_inventory_settings';

export type ReceiptPayment = Pick<Receipt, 'shop' | 'boughtOn' | 'total'>;

interface ReceiptPaymentFormProps {
	payment: ReceiptPayment;
	shops: Shop[];
	onSave: (payment: ReceiptPayment) => void;
}

function ReceiptPaymentForm({ payment, shops, onSave }: ReceiptPaymentFormProps) {
	const t = useTranslate();
	const { today } = usePage().props;
	const settings = useInventorySettings();
	const format = useMoneyFormat(settings.currency);
	const [choice, setChoice] = useState(() => shopChoiceOf(payment.shop));
	const [boughtOn, setBoughtOn] = useState(payment.boughtOn);
	const [total, setTotal] = useState(() => (payment.total ? format.field(payment.total) : ''));
	const { shop } = payment;

	const known = shop ? [shop, ...shops.filter((candidate) => shopLabel(candidate) !== shopLabel(shop))] : shops;

	const cents = parseMoney(total);
	const isTotalInvalid = total.trim() !== '' && !cents;

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				onSave({ shop: shopOfChoice(choice), boughtOn, total: cents });
			}}
			className="flex flex-col gap-4"
		>
			<ShopField shops={known} choice={choice} onChange={setChoice} />
			<TextField
				label={t('receipts.bought_on')}
				type="date"
				required
				max={today}
				value={boughtOn}
				onChange={(event) => setBoughtOn(event.target.value)}
			/>
			{settings.tracksPrices && (
				<MoneyField
					label={t('spending.total')}
					value={total}
					symbol={format.symbol}
					error={isTotalInvalid ? t('spending.invalid_amount') : undefined}
					onChange={setTotal}
				/>
			)}
			<Button type="submit" size="lg" disabled={isTotalInvalid}>
				<CheckIcon data-icon="inline-start" />
				{t('common.save')}
			</Button>
		</form>
	);
}

export function ReceiptPaymentDialog({
	open,
	onClose,
	...form
}: ReceiptPaymentFormProps & { open: boolean; onClose: () => void }) {
	const t = useTranslate();

	return (
		<DialogSheet open={open} onOpenChange={(isOpen) => isOpen || onClose()}>
			<DialogSheetContent>
				<DialogHeader>
					<DialogTitle className="pr-8 text-xl font-extrabold">{t('receipts.edit_payment')}</DialogTitle>
				</DialogHeader>
				<ReceiptPaymentForm {...form} />
			</DialogSheetContent>
		</DialogSheet>
	);
}
