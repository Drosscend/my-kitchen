import { Form } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { useId, useState } from 'react';
import { daysUntil } from '#core/dates';
import { CatalogSelect } from '~/components/catalog_select';
import { CheckRow } from '~/components/check_row';
import { ExpiryChoice } from '~/components/expiry_choice';
import { ExpiryStamp } from '~/components/expiry_stamp';
import { categoryIcon } from '~/components/option_icons';
import { Button } from '~/components/ui/button';
import { FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { defaultState, type Catalog } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { useQuantityFormat } from '~/lib/quantities';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

interface Purchase {
	item: ShoppingItem;
	kept: boolean;
	quantity: string;
	unit: string;
	category: string;
	/**
	 * Undefined until chosen, null for no date.
	 */
	expiresOn: string | null | undefined;
}

interface PurchaseRowProps {
	purchase: Purchase;
	state: string;
	undated: boolean;
	open: boolean;
	dateError?: string;
	quantityError?: string;
	catalog: Catalog;
	onChange: (changes: Partial<Purchase>) => void;
	onToggle: () => void;
}

function PurchaseRow({
	purchase,
	state,
	undated,
	open,
	dateError,
	quantityError,
	catalog,
	onChange,
	onToggle,
}: PurchaseRowProps) {
	const t = useTranslate();
	const { item, kept, quantity, unit, category, expiresOn } = purchase;
	const { today } = usePage().props;
	const options = useCatalogOptions(catalog);
	const format = useQuantityFormat();
	const [isEditing, setEditing] = useState(false);
	const quantityErrorId = useId();

	return (
		<li
			ref={dateError || quantityError ? (row) => row?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) : null}
			data-open={open ? '' : undefined}
			className="flex flex-col gap-2 py-1.5 data-open:pb-3.5"
		>
			<div className="flex min-h-10 items-center gap-1.5">
				<CheckRow label={item.name} checked={kept} onCheckedChange={(checked) => onChange({ kept: checked })} />
				{kept && (
					<>
						<Button
							variant="ghost"
							aria-expanded={open}
							aria-label={t('shopping.store.expiry_of', { name: item.name })}
							onClick={onToggle}
							className="px-1.5 font-normal"
						>
							{undated ? (
								<span className="rounded-sm border-[1.5px] border-dashed border-warning px-1.75 py-0.5 text-xs font-bold text-warning-foreground font-stretch-75%">
									{t('shopping.store.to_date')}
								</span>
							) : (
								<ExpiryStamp
									expiryStatus="ok"
									expiresOn={expiresOn ?? null}
									daysLeft={expiresOn ? daysUntil(expiresOn, today) : null}
								/>
							)}
						</Button>
						<Button
							variant="secondary"
							size="sm"
							aria-expanded={isEditing || Boolean(quantityError)}
							aria-label={t('common.edit_name', { name: item.name })}
							onClick={() => setEditing(!isEditing)}
							className="rounded-full bg-muted px-3 text-muted-foreground tabular-nums hover:text-foreground"
						>
							{format.toBuy(Number(quantity), unit)}
						</Button>
					</>
				)}
			</div>
			{kept && (isEditing || quantityError) && (
				<div className="grid grid-cols-[4.5rem_6.5rem_minmax(0,1fr)] gap-2">
					<Input
						type="number"
						inputMode="decimal"
						min={0}
						step="any"
						aria-label={t('common.quantity')}
						aria-invalid={Boolean(quantityError)}
						aria-describedby={quantityError && quantityErrorId}
						value={quantity}
						onChange={(event) => onChange({ quantity: event.target.value })}
						className="tabular-nums"
					/>
					{item.ingredientId === null && (
						<>
							<CatalogSelect
								ariaLabel={t('common.unit')}
								options={options.units}
								value={unit}
								onValueChange={(value) => onChange({ unit: value })}
							/>
							<CatalogSelect
								ariaLabel={t('common.category')}
								options={options.categories}
								value={category}
								icon={categoryIcon}
								onValueChange={(value) => onChange({ category: value })}
							/>
						</>
					)}
				</div>
			)}
			{quantityError && <FieldError id={quantityErrorId}>{quantityError}</FieldError>}
			{open && (
				<ExpiryChoice
					label={t('shopping.store.expiry_of', { name: item.name })}
					state={state}
					error={dateError}
					expiresOn={expiresOn}
					onChange={(date) => onChange({ expiresOn: date })}
				/>
			)}
		</li>
	);
}

interface StorePurchasesFormProps {
	items: ShoppingItem[];
	catalog: Catalog;
	onDone: () => void;
}

function stateOf({ item, category }: Purchase, catalog: Catalog) {
	return category === item.category ? item.state : defaultState(catalog, category);
}

/**
 * Outside the component: React Compiler defines the functions of a component after its first states, which need this one.
 */
function findUndated(purchases: Purchase[], catalog: Catalog) {
	return purchases.find((purchase) => isUndated(purchase, catalog));
}

function isUndated(purchase: Purchase, catalog: Catalog) {
	return purchase.kept && stateOf(purchase, catalog) === 'fresh' && purchase.expiresOn === undefined;
}

export function StorePurchasesForm({ items, catalog, onDone }: StorePurchasesFormProps) {
	const t = useTranslate();
	const household = useHousehold();

	const [purchases, setPurchases] = useState<Purchase[]>(() =>
		items
			.toSorted((a, b) => Number(b.state === 'fresh') - Number(a.state === 'fresh'))
			.map((item) => ({
				item,
				kept: !item.isHousehold,
				quantity: String(item.quantity),
				unit: item.unit,
				category: item.category,
				expiresOn: undefined,
			})),
	);

	const [openId, setOpenId] = useState(() => findUndated(purchases, catalog)?.item.id ?? null);
	const [submitted, setSubmitted] = useState(false);
	const kept = purchases.filter((purchase) => purchase.kept);

	function change(id: string, changes: Partial<Purchase>) {
		const next = purchases.map((purchase) => (purchase.item.id === id ? { ...purchase, ...changes } : purchase));
		setPurchases(next);

		if ('expiresOn' in changes || 'kept' in changes) {
			setOpenId(findUndated(next, catalog)?.item.id ?? null);
			setSubmitted(false);
		}
	}

	function askForDate() {
		const undated = findUndated(kept, catalog);

		if (undated) {
			setOpenId(undated.item.id);
			setSubmitted(true);
		}

		return !undated;
	}

	return (
		<Form
			route="shopping.purchases.store"
			routeParams={{ household: household.id }}
			options={{ preserveScroll: true, preserveState: true }}
			transform={() => ({
				purchases: kept.map(({ item, quantity, unit, category, expiresOn }) => ({
					id: item.id,
					quantity: quantity === '' ? item.quantity : Number(quantity),
					unit,
					category,
					expiresOn,
				})),
				discarded: purchases.filter((purchase) => !purchase.kept).map(({ item }) => item.id),
			})}
			onBefore={askForDate}
			onSuccess={(page) => page.flash.error || onDone()}
			onKeyDown={(event) => {
				// Enter confirms a field, it does not store the basket.
				if (event.key === 'Enter' && event.target instanceof HTMLInputElement) {
					event.preventDefault();
				}
			}}
			className="contents"
		>
			{({ errors, processing }) => (
				<>
					<ul className="-my-3 divide-y divide-dashed">
						{purchases.map((purchase) => (
							<PurchaseRow
								key={purchase.item.id}
								purchase={purchase}
								state={stateOf(purchase, catalog)}
								undated={isUndated(purchase, catalog)}
								open={purchase.kept && openId === purchase.item.id}
								dateError={
									submitted && openId === purchase.item.id && isUndated(purchase, catalog)
										? t('expiry.missing')
										: errors[`purchases.${kept.indexOf(purchase)}.expiresOn`]
								}
								quantityError={errors[`purchases.${kept.indexOf(purchase)}.quantity`]}
								catalog={catalog}
								onChange={(changes) => change(purchase.item.id, changes)}
								onToggle={() => setOpenId(openId === purchase.item.id ? null : purchase.item.id)}
							/>
						))}
					</ul>
					<Button type="submit" disabled={processing} className="h-11 text-[15px]">
						{kept.length > 0 ? t('shopping.store.count', { count: kept.length }) : t('shopping.store.discard')}
					</Button>
				</>
			)}
		</Form>
	);
}
