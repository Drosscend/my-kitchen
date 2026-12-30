import { useRouter } from '@adonisjs/inertia/react';
import { CheckIcon } from 'lucide-react';
import { useState } from 'react';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { FormField } from '~/components/form_field';
import { ShopMark } from '~/components/shop_mark';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { Input } from '~/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { readPayment, useMoneyFormat } from '~/lib/money';
import { type SpendingSettings } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

interface TripPaymentFormProps {
	tripId: string;
	payment?: { shop: string | null; total: number | null; nonFoodTotal: number | null };
	/**
	 * Set right after the purchases were put away, when the question comes unasked.
	 */
	isJustStored?: boolean;
	settings: SpendingSettings;
	shops: string[];
	onDone: () => void;
}

const OTHER = 'other';

function MoneyField({
	label,
	value,
	symbol,
	error,
	onChange,
}: {
	label: string;
	value: string;
	symbol: string;
	error?: string;
	onChange: (value: string) => void;
}) {
	return (
		<FormField label={label} error={error}>
			<InputGroup className="h-12">
				<InputGroupInput
					inputMode="decimal"
					autoComplete="off"
					value={value}
					onChange={(event) => onChange(event.target.value)}
					className="text-lg tabular-nums"
				/>
				<InputGroupAddon align="inline-end">{symbol}</InputGroupAddon>
			</InputGroup>
		</FormField>
	);
}

function TripPaymentForm({ tripId, payment, isJustStored = false, settings, shops, onDone }: TripPaymentFormProps) {
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();
	const format = useMoneyFormat(settings.currency);
	const known = payment?.shop ? [...new Set([payment.shop, ...shops])].slice(0, 3) : shops;
	const [choice, setChoice] = useState<string | null>(payment?.shop ?? null);
	const [otherShop, setOtherShop] = useState('');
	const [total, setTotal] = useState(() => (payment?.total ? format.field(payment.total) : ''));
	const [nonFood, setNonFood] = useState(() => (payment?.nonFoodTotal ? format.field(payment.nonFoodTotal) : ''));
	const [processing, setProcessing] = useState(false);
	const paid = readPayment({ total, nonFood });
	const shop = (choice === OTHER ? otherShop.trim() : choice) || null;
	const isRefused = paid.isTotalInvalid || paid.isNonFoodInvalid || paid.isOverTotal;
	const saysNothing = !payment && !shop && !paid.total;
	const params = { household: household.id };

	function save() {
		router.visit(
			{ route: 'purchases.payment.update', routeParams: { ...params, id: tripId } },
			{
				method: 'put',
				data: { shop, total: paid.total, nonFoodTotal: paid.nonFoodTotal },
				preserveScroll: true,
				preserveState: true,
				onStart: () => setProcessing(true),
				onSuccess: (page) => page.flash.error || onDone(),
				onFinish: () => setProcessing(false),
			},
		);
	}

	function stopAsking() {
		router.visit(
			{ route: 'spending.settings.update', routeParams: params },
			{ method: 'put', data: { isTracked: false }, preserveScroll: true, preserveState: true, onSuccess: onDone },
		);
	}

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				save();
			}}
			className="flex flex-col gap-4"
		>
			<ToggleGroup
				aria-label={t('spending.shop')}
				value={choice ? [choice] : []}
				onValueChange={([next]) => setChoice(next ?? null)}
				className="grid w-full grid-cols-4 gap-2"
			>
				{[...known, OTHER].map((value) => (
					<ToggleGroupItem
						key={value}
						value={value}
						className="h-20.5 min-w-0 flex-col gap-1.5 rounded-xl border bg-card px-1 font-semibold aria-pressed:border-primary aria-pressed:bg-card aria-pressed:ring-1 aria-pressed:ring-primary"
					>
						<ShopMark shop={value === OTHER ? null : value} className="size-9" />
						<span className="w-full truncate text-center">{value === OTHER ? t('spending.other_shop') : value}</span>
					</ToggleGroupItem>
				))}
			</ToggleGroup>
			{choice === OTHER && (
				<FormField label={t('spending.shop')}>
					<Input maxLength={60} value={otherShop} onChange={(event) => setOtherShop(event.target.value)} />
				</FormField>
			)}
			{settings.isTracked && (
				<>
					<MoneyField
						label={t('spending.total')}
						value={total}
						symbol={format.symbol}
						error={paid.isTotalInvalid ? t('spending.invalid_amount') : undefined}
						onChange={setTotal}
					/>
					<MoneyField
						label={t('spending.including_non_food')}
						value={nonFood}
						symbol={format.symbol}
						error={nonFoodError(paid, t)}
						onChange={setNonFood}
					/>
				</>
			)}
			<Button type="submit" size="lg" className="h-12 text-base" disabled={processing || isRefused || saysNothing}>
				<CheckIcon data-icon="inline-start" />
				{t('common.save')}
			</Button>
			{isJustStored && (
				<div className="flex justify-between">
					<Button variant="link" className="px-0" onClick={onDone}>
						{t('spending.skip')}
					</Button>
					{settings.canManage && (
						<Button variant="link" className="px-0 text-muted-foreground" onClick={stopAsking}>
							{t('spending.stop_asking')}
						</Button>
					)}
				</div>
			)}
		</form>
	);
}

function nonFoodError(
	{ isNonFoodInvalid, isOverTotal }: ReturnType<typeof readPayment>,
	t: ReturnType<typeof useTranslate>,
) {
	if (isNonFoodInvalid) {
		return t('spending.invalid_amount');
	}

	return isOverTotal ? t('spending.over_total') : undefined;
}

export function TripPaymentDialog({ open, ...form }: TripPaymentFormProps & { open: boolean }) {
	const t = useTranslate();

	return (
		<DialogSheet open={open} onOpenChange={(isOpen) => isOpen || form.onDone()}>
			<DialogSheetContent>
				<DialogHeader>
					<DialogTitle className="pr-8 text-xl font-extrabold">
						{t(form.settings.isTracked ? 'spending.how_much' : 'spending.shop')}
					</DialogTitle>
				</DialogHeader>
				<TripPaymentForm {...form} />
			</DialogSheetContent>
		</DialogSheet>
	);
}
