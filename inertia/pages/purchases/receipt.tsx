import { Link, useRouter } from '@adonisjs/inertia/react';
import { Head, usePage } from '@inertiajs/react';
import { ArrowLeftIcon, PackageCheckIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { daysUntil } from '#core/dates';
import { CategoryMark } from '~/components/category_mark';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { FormField } from '~/components/form_field';
import { FreshDates } from '~/components/fresh_dates';
import { MoneyField } from '~/components/money_field';
import { Page } from '~/components/page';
import { ReceiptLineDialog } from '~/components/receipt_line_dialog';
import { ShopMark } from '~/components/shop_mark';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { Input } from '~/components/ui/input';
import { Switch } from '~/components/ui/switch';
import { type Catalog } from '~/lib/catalog';
import { parseMoney, useMoneyFormat } from '~/lib/money';
import { useQuantityFormat } from '~/lib/quantities';
import { shopChoiceOf, shopOfChoice } from '~/lib/shop';
import { type PantryProduct, type Receipt, type ReceiptLine } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	receipt: Receipt;
	pantry: PantryProduct[];
	catalog: Catalog;
}>;

/**
 * An older receipt was put away long ago: it only joins the history, unless a member says otherwise.
 */
const STOCKED_DAYS = 3;

interface LineRowProps {
	line: ReceiptLine;
	onEdit: () => void;
}

function LineRow({ line, onEdit }: LineRowProps) {
	const settings = useInventorySettings();
	const t = useTranslate();
	const quantities = useQuantityFormat();
	const { money } = useMoneyFormat(settings.currency);

	return (
		<li>
			<button
				type="button"
				aria-label={t('common.edit_name', { name: line.name })}
				onClick={onEdit}
				className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-md py-1.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				<CategoryMark category={line.category} className="size-7" />
				<span className="min-w-0 flex-1">
					<span className="block truncate text-base font-semibold">{line.name}</span>
					<span className="block truncate text-muted-foreground">
						{line.isSure ? quantities.toBuy(line.amount) : line.text}
					</span>
				</span>
				{settings.tracksPrices && (
					<span className="shrink-0 text-base font-bold tabular-nums">{money(line.price)}</span>
				)}
			</button>
		</li>
	);
}

export default function CheckReceipt({ receipt, pantry, catalog }: PageProps) {
	const t = useTranslate();
	const household = useHousehold();
	const settings = useInventorySettings();
	const router = useRouter();
	const { today } = usePage().props;

	const { money, field, symbol } = useMoneyFormat(settings.currency);

	const [lines, setLines] = useState(() => receipt.lines.map((line, index) => ({ ...line, key: String(index) })));
	const [shop, setShop] = useState(() => shopChoiceOf(receipt.shop));
	const [boughtOn, setBoughtOn] = useState(receipt.boughtOn);
	const [total, setTotal] = useState(() => (receipt.total ? field(receipt.total) : ''));
	const [isStocked, setStocked] = useState(() => daysUntil(today, receipt.boughtOn) <= STOCKED_DAYS);
	const [editedKey, setEditedKey] = useState<string | null>(null);
	const [dates, setDates] = useState<Record<string, string | null>>({});
	const [isDating, setDating] = useState(false);
	const [processing, setProcessing] = useState(false);

	const cents = parseMoney(total);
	const sum = lines.reduce((amount, { price }) => amount + price, 0);
	const isTotalInvalid = total.trim() !== '' && !cents;
	const unsure = lines.filter(({ isSure }) => !isSure);
	const food = lines.filter(({ isSure, isFood }) => isSure && isFood);
	const others = lines.filter(({ isSure, isFood }) => isSure && !isFood);

	const fresh = lines
		.filter(({ isFood, state }) => isFood && state === 'fresh')
		.map((line) => ({ ...line, id: line.key }));

	const edited = lines.find(({ key }) => key === editedKey) ?? null;
	const isComplete = !isTotalInvalid && boughtOn !== '' && lines.length > 0;
	const canStore = isComplete && !processing;
	const asksForDates = settings.tracksExpiry && isStocked && fresh.length > 0;

	function store() {
		router.visit(
			{ route: 'receipts.store', routeParams: { household: household.id, id: receipt.id } },
			{
				data: {
					shop: shopOfChoice(shop),
					boughtOn,
					total: cents,
					isStocked,
					lines: lines.map(({ text, name, productId, category, state, isFood, amount, price, key }) => ({
						text,
						name,
						productId,
						category,
						state,
						isFood,
						amount: { ...amount },
						price,
						expiresOn: dates[key] ?? null,
					})),
				},
				preserveScroll: true,
				preserveState: true,
				onStart: () => setProcessing(true),
				onFinish: () => setProcessing(false),
			},
		);
	}

	function rowsOf(shown: typeof lines) {
		return (
			<ul className="divide-y divide-dashed">
				{shown.map((line) => (
					<LineRow key={line.key} line={line} onEdit={() => setEditedKey(line.key)} />
				))}
			</ul>
		);
	}

	return (
		<>
			<Head title={t('receipts.check')} />
			<Page>
				<div className="-mt-2 mb-4 flex items-center justify-between">
					<Button
						variant="ghost"
						className="-ml-2.5 text-muted-foreground"
						render={<Link route="purchases.index" routeParams={{ household: household.id }} />}
					>
						<ArrowLeftIcon data-icon="inline-start" />
						{t('spending.my_purchases')}
					</Button>
					<ConfirmDeleteDialog
						title={t('receipts.discard.title')}
						description={t('receipts.discard.description')}
						onConfirm={() =>
							router.visit({ route: 'receipts.destroy', routeParams: { household: household.id, id: receipt.id } })
						}
						trigger={
							<Button variant="ghost" size="icon" aria-label={t('receipts.discard.action')}>
								<Trash2Icon className="text-muted-foreground" />
							</Button>
						}
					/>
				</div>
				<h1 className="mb-6 text-4xl leading-none">{t('receipts.check')}</h1>
				<div className="grid grid-cols-1 items-start gap-5.5 lg:grid-cols-[22rem_minmax(0,1fr)]">
					<section className="flex flex-col gap-4 rounded-[14px] border bg-card p-4 sm:p-6 lg:sticky lg:top-6">
						<div className="flex items-end gap-3">
							<ShopMark name={shop.name} className="size-11" />
							<FormField label={t('spending.shop')} className="flex-1">
								<Input
									maxLength={60}
									value={shop.name}
									onChange={(event) => setShop({ ...shop, name: event.target.value })}
									className="h-11"
								/>
							</FormField>
						</div>
						<FormField label={t('spending.town')}>
							<Input
								maxLength={60}
								value={shop.town}
								onChange={(event) => setShop({ ...shop, town: event.target.value })}
								className="h-11"
							/>
						</FormField>
						<FormField label={t('receipts.bought_on')}>
							<Input
								type="date"
								required
								max={today}
								value={boughtOn}
								onChange={(event) => setBoughtOn(event.target.value)}
								className="h-11"
							/>
						</FormField>
						{settings.tracksPrices && (
							<MoneyField
								label={t('spending.total')}
								value={total}
								symbol={symbol}
								error={isTotalInvalid ? t('spending.invalid_amount') : undefined}
								onChange={setTotal}
							/>
						)}
						{settings.tracksPrices && !isTotalInvalid && cents !== sum && (
							<p className="rounded-lg bg-note-soon px-3 py-2.5 text-warning-foreground">
								{t('receipts.sum_differs', { sum: money(sum) })}
							</p>
						)}
						<label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-semibold">
							{t('receipts.add_to_pantry')}
							<Switch checked={isStocked} onCheckedChange={setStocked} />
						</label>
						<Button
							size="lg"
							className="max-lg:hidden"
							disabled={!canStore}
							onClick={() => (asksForDates ? setDating(true) : store())}
						>
							<PackageCheckIcon data-icon="inline-start" />
							{t(asksForDates ? 'shopping.store.next' : 'common.save')}
						</Button>
					</section>
					<div className="flex min-w-0 flex-col gap-5.5">
						{unsure.length > 0 && (
							<section className="rounded-[14px] border border-warning bg-note-soon px-4 pt-4 pb-1 sm:px-6">
								<h2 className="mb-1 text-xl">{t('receipts.lines_to_check', { count: unsure.length })}</h2>
								{rowsOf(unsure)}
							</section>
						)}
						{food.length > 0 && (
							<section className="rounded-[14px] border bg-card px-4 pt-4 pb-1 sm:px-6">
								<h2 className="mb-1 text-xl">{t('spending.food')}</h2>
								{rowsOf(food)}
							</section>
						)}
						{others.length > 0 && (
							<section className="rounded-[14px] border bg-card px-4 pt-4 pb-1 sm:px-6">
								<h2 className="mb-1 text-xl">{t('spending.non_food')}</h2>
								{rowsOf(others)}
							</section>
						)}
						<Button
							size="lg"
							className="lg:hidden"
							disabled={!canStore}
							onClick={() => (asksForDates ? setDating(true) : store())}
						>
							<PackageCheckIcon data-icon="inline-start" />
							{t(asksForDates ? 'shopping.store.next' : 'common.save')}
						</Button>
					</div>
				</div>
				<ReceiptLineDialog
					key={editedKey}
					line={edited}
					pantry={pantry}
					catalog={catalog}
					onClose={() => setEditedKey(null)}
					onSave={(line) => {
						setLines((current) => current.map((item) => (item.key === editedKey ? { ...line, key: item.key } : item)));
						setEditedKey(null);
					}}
					onRemove={() => {
						setLines((current) => current.filter(({ key }) => key !== editedKey));
						setEditedKey(null);
					}}
				/>
				<DialogSheet open={isDating} onOpenChange={setDating}>
					<DialogSheetContent className="sm:max-w-lg">
						<DialogHeader>
							<DialogTitle className="pr-8 text-xl font-extrabold">{t('shopping.store.dates')}</DialogTitle>
						</DialogHeader>
						<FreshDates items={fresh} dates={dates} onChange={setDates} />
						<Button size="lg" disabled={processing} onClick={store}>
							<PackageCheckIcon data-icon="inline-start" />
							{t('shopping.store.confirm')}
						</Button>
					</DialogSheetContent>
				</DialogSheet>
			</Page>
		</>
	);
}
