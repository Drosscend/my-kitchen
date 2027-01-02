import { Link, useRouter } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { ArrowLeftIcon, ChevronDownIcon, PackageCheckIcon, PencilIcon, Trash2Icon, UnlinkIcon } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';
import { isSameName } from '#core/text';
import { BasketNotFound } from '~/components/basket_not_found';
import { CategoryMark } from '~/components/category_mark';
import { Chip } from '~/components/chip';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { FloatingBar } from '~/components/floating_bar';
import { FreshDates } from '~/components/fresh_dates';
import { stateIcon } from '~/components/option_icons';
import { Page } from '~/components/page';
import { ReceiptLineDialog } from '~/components/receipt_line_dialog';
import { ReceiptPaymentDialog, type ReceiptPayment } from '~/components/receipt_payment_dialog';
import { ShopMark } from '~/components/shop_mark';
import { Button } from '~/components/ui/button';
import { Checkbox } from '~/components/ui/checkbox';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { canExpire, type Catalog } from '~/lib/catalog';
import { useDateFormat } from '~/lib/dates';
import { groupLines, type LineGroup } from '~/lib/line_groups';
import { useMoneyFormat } from '~/lib/money';
import { useQuantityFormat } from '~/lib/quantities';
import { type BasketItem, type PantryProduct, type Receipt, type ReceiptLine, type Shop } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	receipt: Receipt;
	pantry: PantryProduct[];
	shops: Shop[];
	catalog: Catalog;
}>;

interface CheckedLine extends ReceiptLine {
	key: string;
	/**
	 * As read, before it took the name of an item of the basket.
	 */
	unlinked: CheckedLine | null;
}

function linkedTo(line: CheckedLine, { id, name, productId, category, state }: BasketItem): CheckedLine {
	return {
		...line,
		itemId: id,
		name,
		productId,
		category,
		state,
		isFood: canExpire(category),
		isStocked: true,
		choices: [],
		unlinked: { ...line, itemId: null },
	};
}

interface LineRowProps {
	line: CheckedLine;
	isGrouped?: boolean;
	onStock: (isStocked: boolean) => void;
	onEdit: () => void;
	onUnlink: () => void;
	onChoose: (choice: ReceiptLine['choices'][number]) => void;
}

function LineRow({ line, isGrouped = false, onStock, onEdit, onUnlink, onChoose }: LineRowProps) {
	const id = useId();
	const settings = useInventorySettings();
	const t = useTranslate();
	const quantities = useQuantityFormat();
	const { money } = useMoneyFormat(settings.currency);

	return (
		<li className="flex flex-wrap items-center">
			<Checkbox
				aria-label={t('receipts.store_line', { name: line.name })}
				checked={line.isStocked}
				onCheckedChange={(checked) => onStock(checked === true)}
				className="mr-3 size-6 cursor-pointer bg-card"
			/>
			<button
				type="button"
				aria-label={t('common.edit_name', { name: line.name })}
				onClick={onEdit}
				className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md py-1.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				<CategoryMark category={line.category} className="size-7" />
				<span className="min-w-0 flex-1">
					<span id={`${id}-name`} className="block text-base leading-snug font-semibold wrap-break-word">
						{line.name}
					</span>
					<span className="block truncate text-muted-foreground">
						{line.isSure || line.choices.length > 0 ? quantities.toBuy(line.amount) : line.text}
					</span>
					{(line.unlinked || isGrouped) && line.isSure && (
						<span className="block truncate text-muted-foreground">{line.text}</span>
					)}
				</span>
				{settings.tracksPrices && (
					<span id={`${id}-price`} className="shrink-0 text-base font-bold tabular-nums">
						{money(line.price)}
					</span>
				)}
			</button>
			{line.unlinked && (
				<Button
					variant="ghost"
					size="icon"
					aria-label={t('receipts.unlink', { name: line.name })}
					className="-mr-2 text-muted-foreground"
					onClick={onUnlink}
				>
					<UnlinkIcon />
				</Button>
			)}
			{line.choices.length > 0 && (
				<fieldset aria-labelledby={`${id}-name ${id}-price`} className="flex w-full flex-wrap gap-2 pb-3 pl-9">
					{line.choices.map((choice) => (
						<Chip
							key={choice.productId ?? choice.name}
							pressed={false}
							className="max-w-full"
							onPressedChange={() => onChoose(choice)}
						>
							{line.choices.some((other) => other !== choice && isSameName(other.name, choice.name)) && (
								<>
									{stateIcon(choice.state)}
									<span className="sr-only">{t(`catalog.states.${choice.state}`)}</span>
								</>
							)}
							<span className="truncate">{choice.name}</span>
						</Chip>
					))}
					<Chip pressed={false} onPressedChange={onEdit}>
						{t('receipts.other_product')}
					</Chip>
				</fieldset>
			)}
		</li>
	);
}

interface GroupRowProps {
	group: LineGroup<CheckedLine>;
	onStock: (isStocked: boolean) => void;
	children: ReactNode;
}

function GroupRow({ group: { lines, amount, price }, onStock, children }: GroupRowProps) {
	const settings = useInventorySettings();
	const t = useTranslate();
	const quantities = useQuantityFormat();
	const { money } = useMoneyFormat(settings.currency);
	const [{ name, category }] = lines;

	return (
		<li className="flex items-start">
			<Checkbox
				aria-label={t('receipts.store_line', { name })}
				checked={lines.every(({ isStocked }) => isStocked)}
				onCheckedChange={(checked) => onStock(checked === true)}
				className="mt-4 mr-3 size-6 cursor-pointer bg-card"
			/>
			<details className="group min-w-0 flex-1">
				<summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-md py-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
					<CategoryMark category={category} className="size-7" />
					<span className="min-w-0 flex-1">
						<span className="block text-base leading-snug font-semibold wrap-break-word">{name}</span>
						<span className="flex items-center gap-1 text-muted-foreground">
							{amount && quantities.toBuy(amount)}
							<ChevronDownIcon className="size-4 group-open:rotate-180" />
						</span>
					</span>
					{settings.tracksPrices && price !== null && (
						<span className="shrink-0 text-base font-bold tabular-nums">{money(price)}</span>
					)}
				</summary>
				<ul className="mb-2 divide-y divide-dashed border-t border-dashed">{children}</ul>
			</details>
		</li>
	);
}

export default function CheckReceipt({ receipt, pantry, shops, catalog }: PageProps) {
	const t = useTranslate();
	const household = useHousehold();
	const settings = useInventorySettings();
	const router = useRouter();
	const dayFormat = useDateFormat();
	const { money } = useMoneyFormat(settings.currency);

	const [lines, setLines] = useState(() =>
		receipt.lines.map((read, index): CheckedLine => {
			const line = { ...read, key: String(index), unlinked: null };
			const item = receipt.basket.find(({ id }) => id === line.itemId);

			return item && !isSameName(item.name, line.name) ? linkedTo(line, item) : line;
		}),
	);

	const [payment, setPayment] = useState<ReceiptPayment>(receipt);
	const [isEditingPayment, setEditingPayment] = useState(false);
	const [editedKey, setEditedKey] = useState<string | null>(null);
	const [dates, setDates] = useState<Record<string, string | null>>({});
	const [isDating, setDating] = useState(false);
	const [processing, setProcessing] = useState(false);

	const shop = payment.shop ?? { name: t('spending.some_shop'), town: null };
	const sum = lines.reduce((amount, { price }) => amount + price, 0);
	const stocked = lines.filter(({ isStocked }) => isStocked);
	const unsure = lines.filter(({ isSure }) => !isSure);
	const undecided = lines.filter(({ choices }) => choices.length > 0);
	const listed = lines.filter(({ isSure, itemId }) => isSure && itemId !== null);
	const others = lines.filter(({ isSure, itemId }) => isSure && itemId === null);

	const notFound = receipt.basket.filter((item) =>
		lines.every(
			({ itemId, name, choices }) =>
				itemId !== item.id && !isSameName(name, item.name) && choices.every((choice) => choice.itemId !== item.id),
		),
	);

	const products = groupLines(stocked, ({ state }) => state);
	const freshGroups = products.filter(({ lines: [{ state }] }) => state === 'fresh');
	const fresh = freshGroups.map(({ lines: [line] }) => ({ ...line, id: line.key }));
	const edited = lines.find(({ key }) => key === editedKey) ?? null;
	const asksForDates = settings.tracksExpiry && fresh.length > 0;

	function expiryOf(line: CheckedLine) {
		const group = freshGroups.find((candidate) => candidate.lines.includes(line));

		return (group && dates[group.lines[0].key]) ?? null;
	}

	function stock(keys: string[], isStocked: boolean) {
		setLines((current) => current.map((line) => (keys.includes(line.key) ? { ...line, isStocked } : line)));
	}

	function store() {
		router.visit(
			{ route: 'receipts.store', routeParams: { household: household.id, id: receipt.id } },
			{
				data: {
					shop: payment.shop,
					boughtOn: payment.boughtOn,
					total: payment.total,
					lines: lines.map((line) => ({
						text: line.text,
						name: line.name,
						productId: line.productId,
						itemId: line.itemId,
						category: line.category,
						state: line.state,
						isFood: line.isFood,
						isStocked: line.isStocked,
						amount: { ...line.amount },
						price: line.price,
						expiresOn: expiryOf(line),
					})),
				},
				preserveScroll: true,
				preserveState: true,
				onStart: () => setProcessing(true),
				onFinish: () => setProcessing(false),
			},
		);
	}

	function rowOf(line: CheckedLine, isGrouped = false) {
		return (
			<LineRow
				key={line.key}
				line={line}
				isGrouped={isGrouped}
				onStock={(isStocked) => stock([line.key], isStocked)}
				onEdit={() => setEditedKey(line.key)}
				onChoose={(choice) =>
					setLines((current) =>
						current.map((item) => (item.key === line.key ? { ...item, ...choice, isSure: true, choices: [] } : item)),
					)
				}
				onUnlink={() => setLines((current) => current.map((item) => (item.key === line.key && item.unlinked) || item))}
			/>
		);
	}

	function groupsOf(shown: CheckedLine[]) {
		return (
			<ul className="divide-y divide-dashed">
				{groupLines(shown, ({ state }) => state).map((group) =>
					group.lines.length === 1 ? (
						rowOf(group.lines[0])
					) : (
						<GroupRow
							key={group.lines[0].key}
							group={group}
							onStock={(isStocked) =>
								stock(
									group.lines.map(({ key }) => key),
									isStocked,
								)
							}
						>
							{group.lines.map((line) => rowOf(line, true))}
						</GroupRow>
					),
				)}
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
				<div className="grid grid-cols-1 items-start gap-5.5 pb-24 lg:grid-cols-[22rem_minmax(0,1fr)]">
					<section className="flex flex-col gap-3 rounded-xl border bg-card p-4 lg:sticky lg:top-6">
						<div className="flex items-center gap-3">
							<ShopMark name={payment.shop?.name} className="size-11" />
							<p className="min-w-0 flex-1 text-base leading-snug text-muted-foreground">
								<b className="block wrap-break-word text-foreground">{shop.name}</b>
								{shop.town && <span className="block wrap-break-word">{shop.town}</span>}
								{dayFormat.day(payment.boughtOn)}
							</p>
							{settings.tracksPrices && payment.total !== null && (
								<b className="shrink-0 text-lg tabular-nums">{money(payment.total)}</b>
							)}
							<Button
								variant="ghost"
								size="icon"
								aria-label={t('receipts.edit_payment')}
								className="-mr-3 -ml-2 size-11 shrink-0 text-muted-foreground"
								onClick={() => setEditingPayment(true)}
							>
								<PencilIcon />
							</Button>
						</div>
						{settings.tracksPrices && payment.total !== sum && (
							<p className="rounded-lg bg-note-soon px-3 py-2.5 text-warning-foreground">
								{t('receipts.sum_differs', { sum: money(sum) })}
							</p>
						)}
					</section>
					<div className="flex min-w-0 flex-col gap-5.5">
						{unsure.length > 0 && (
							<section className="rounded-xl border border-warning bg-note-soon px-4 pt-4 pb-1 sm:px-6">
								<h2 className="mb-1 text-xl">{t('receipts.lines_to_check', { count: unsure.length })}</h2>
								<ul className="divide-y divide-dashed">{unsure.map((line) => rowOf(line))}</ul>
							</section>
						)}
						{notFound.length > 0 && (
							<BasketNotFound
								items={notFound}
								lines={lines.filter(({ itemId }) => itemId === null)}
								onLink={(line, item) =>
									setLines((current) =>
										current.map((other) =>
											other.key === line.key ? { ...linkedTo(other, item), isSure: true } : other,
										),
									)
								}
							/>
						)}
						<section className="rounded-xl border bg-card px-4 pt-3 pb-1 sm:px-6">
							<h2 className="text-xl">{t('receipts.to_store')}</h2>
							{listed.length > 0 && (
								<>
									<h3 className="mt-2 text-base text-muted-foreground">{t('receipts.on_list')}</h3>
									{groupsOf(listed)}
								</>
							)}
							{listed.length > 0 && others.length > 0 && (
								<h3 className="mt-3 text-base text-muted-foreground">{t('receipts.beyond_list')}</h3>
							)}
							{others.length > 0 && groupsOf(others)}
						</section>
					</div>
				</div>
				<FloatingBar>
					<Button
						size="lg"
						className="flex-1"
						disabled={processing || lines.length === 0 || undecided.length > 0}
						onClick={() => (asksForDates ? setDating(true) : store())}
					>
						<PackageCheckIcon data-icon="inline-start" />
						{undecided.length > 0
							? t('receipts.lines_to_check', { count: undecided.length })
							: t('receipts.store', { count: products.length })}
					</Button>
				</FloatingBar>
				<ReceiptPaymentDialog
					payment={payment}
					shops={shops}
					open={isEditingPayment}
					onClose={() => setEditingPayment(false)}
					onSave={(saved) => {
						setPayment(saved);
						setEditingPayment(false);
					}}
				/>
				<ReceiptLineDialog
					key={editedKey}
					line={edited}
					pantry={pantry}
					catalog={catalog}
					onClose={() => setEditedKey(null)}
					onSave={(line) => {
						setLines((current) =>
							current.map((item) =>
								item.key === editedKey
									? { ...item, ...line, unlinked: line.itemId === item.itemId ? item.unlinked : null }
									: item,
							),
						);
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
