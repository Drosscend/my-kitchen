import { usePage } from '@inertiajs/react';
import { MinusIcon, PlusIcon, SlidersHorizontalIcon } from 'lucide-react';
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { roundQuantity } from '#core/quantity';
import { CatalogSelect } from '~/components/catalog_select';
import { CategoryMark } from '~/components/category_mark';
import { ExpiryStamp } from '~/components/expiry_stamp';
import { useDeparture } from '~/components/flights';
import { IngredientDialog } from '~/components/ingredient_dialog';
import { categoryIcon, stateIcon } from '~/components/option_icons';
import { PriceDialog } from '~/components/price_dialog';
import { ShoppingSlip } from '~/components/shopping_slip';
import { SlammedStamp } from '~/components/slammed_stamp';
import { Stamp } from '~/components/stamp';
import { StateMark } from '~/components/state_mark';
import { Button } from '~/components/ui/button';
import { FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '~/components/ui/input-group';
import { canExpire, type Batch, type Catalog, type Ingredient } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { type UnitPrice, usePriceFormat } from '~/lib/prices';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';
import { useIngredientActions } from '~/lib/use_ingredient_actions';
import { useInventorySettings } from '~/lib/use_inventory_settings';

interface InventoryRowProps {
	ingredient: Ingredient;
	showsPrices: boolean;
	catalog: Catalog;
}

type EditableField = 'name' | 'quantity' | 'category' | 'state' | null;

function focus(button: HTMLButtonElement | null) {
	button?.focus();
}

function PriceButton({ ingredient, price }: { ingredient: Ingredient; price: UnitPrice }) {
	const t = useTranslate();
	const label = usePriceFormat(price).perUnit(price.cents);

	return (
		<PriceDialog
			product={{ name: ingredient.name, ingredientId: ingredient.id }}
			trigger={
				<button
					type="button"
					aria-label={`${t('common.labelled', { label: t('prices.see'), value: ingredient.name })}, ${label}`}
					className="block h-9 max-w-full cursor-pointer truncate text-left text-sm font-semibold tabular-nums underline-offset-4 hover:underline"
				>
					{label}
				</button>
			}
		/>
	);
}

export function InventoryRow({ ingredient, showsPrices, catalog }: InventoryRowProps) {
	const settings = useInventorySettings();
	const { errors, update, updateField, adjustBatch, refillBatch } = useIngredientActions(ingredient);
	const catalogOptions = useCatalogOptions(catalog);
	const t = useTranslate();
	const { flash } = usePage();
	const format = useQuantityFormat();
	const stock = format.stockParts(ingredient);
	const unitLabel = format.unitLabel(stock, stock.count);
	const [isDialogOpen, setDialogOpen] = useState(false);
	const [editedField, setEditing] = useState<EditableField>(null);
	const [leftField, setLeftField] = useState<EditableField>(null);
	const quantityErrorId = useId();
	const [firstBatch, ...otherBatches] = ingredient.batches;
	const onlyBatch = otherBatches.length === 0 ? firstBatch : undefined;
	const [pressedBatch, setPressedBatch] = useState<Batch>();
	const [draftName, setDraftName] = useState(ingredient.name);
	const [draftQuantity, setDraftQuantity] = useState(String(stock.count));
	const isFrozen = ingredient.state === 'frozen';
	const isOut = ingredient.quantity === 0;
	const isJustListed = flash.listed?.isAdded === true && flash.listed.ingredientId === ingredient.id;

	const row = useDeparture(isJustListed, {
		to: 'shopping',
		content: <ShoppingSlip name={ingredient.name} />,
	});

	function startEditing(field: EditableField) {
		setDraftName(ingredient.name);
		setDraftQuantity(String(stock.count));
		setLeftField(null);
		setEditing(field);
	}

	function commitName() {
		const name = draftName.trim();

		if (name && name !== ingredient.name) {
			update({ name });
		}

		setEditing(null);
	}

	/**
	 * With several batches, only the sheet tells which date changes. With none left, the last one pressed here comes back.
	 */
	function press(button: 'minus' | 'plus') {
		if (onlyBatch) {
			setPressedBatch(onlyBatch);
			adjustBatch(onlyBatch, button);
		} else if (!firstBatch && pressedBatch) {
			refillBatch(pressedBatch);
		} else {
			setDialogOpen(true);
		}
	}

	/**
	 * Enter saves, then leaving the field comes here again, when the same number may be read in another unit.
	 */
	function commitQuantity() {
		if (editedField !== 'quantity') {
			return;
		}

		const quantity = roundQuantity(Number(draftQuantity) * stock.scale);

		if (draftQuantity !== '' && quantity !== ingredient.quantity) {
			update({ quantity });
		}

		setEditing(null);
	}

	function onKeyDown(event: KeyboardEvent, commit: () => void, cancel: () => void) {
		if (event.key === 'Enter') {
			// The button that takes the place of the field would hear the same key.
			event.preventDefault();
			commit();
		} else if (event.key === 'Escape') {
			cancel();
		}
	}

	function selectCell({
		field,
		options,
		editLabel,
		label,
		icon,
	}: {
		field: 'category' | 'state';
		options: { value: string; label: string }[];
		editLabel: string;
		label: ReactNode;
		icon?: (value: string) => ReactNode;
	}) {
		if (field === 'state' && !canExpire(ingredient.category)) {
			return null;
		}

		const ariaLabel = t('common.labelled', { label: editLabel, value: ingredient.name });

		if (editedField !== field) {
			return (
				<button
					ref={leftField === field ? focus : undefined}
					type="button"
					onClick={() => startEditing(field)}
					aria-label={`${ariaLabel}, ${options.find(({ value }) => value === ingredient[field])?.label}`}
					className="flex h-9 cursor-pointer items-center gap-1.5 truncate text-left text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
				>
					{label}
				</button>
			);
		}

		return (
			<CatalogSelect
				options={options}
				value={ingredient[field]}
				ariaLabel={ariaLabel}
				icon={icon}
				opensOnMount
				onOpenChange={(open) => {
					if (!open) {
						setEditing(null);
						setLeftField(field);
					}
				}}
				onValueChange={(value) => updateField(field, value)}
			/>
		);
	}

	const expiry = (
		<>
			{settings.tracksExpiry && canExpire(ingredient.category) && !isOut && <ExpiryStamp {...ingredient} />}
			{ingredient.batches.length > 1 && (
				<span className="text-xs text-muted-foreground">
					{t('inventory.lot.count', { count: ingredient.batches.length })}
				</span>
			)}
		</>
	);

	const stockAlert = (
		<>
			<SlammedStamp isShown={isOut} tone="expired">
				{t('inventory.out_of_stock')}
			</SlammedStamp>
			{ingredient.isLowStock && !isOut && <Stamp tone="low">{t('inventory.low_stock')}</Stamp>}
		</>
	);

	return (
		<li
			ref={row}
			className="grid grid-cols-1 items-center gap-x-2 px-3.5 py-2.75 transition-colors hover:bg-muted/60 lg:grid-cols-(--row-columns) lg:px-5 lg:py-1.75 xl:gap-x-4"
		>
			<div className="min-w-0">
				<button
					type="button"
					onClick={() => setDialogOpen(true)}
					className="flex min-h-11 w-full min-w-0 items-center gap-2.5 text-left lg:hidden"
				>
					<CategoryMark category={ingredient.category} className="size-7" />
					<span className="flex min-w-0 flex-1 flex-col items-start gap-1">
						<span className="max-w-full truncate text-base font-semibold">{ingredient.name}</span>
						<span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
							{expiry}
							{stockAlert}
							{isFrozen && (
								<>
									<StateMark state="frozen" className="size-3.5" />
									<span className="sr-only">{t('catalog.states.frozen')}</span>
								</>
							)}
						</span>
					</span>
					{!isOut && (
						<span className="flex shrink-0 flex-col items-end whitespace-nowrap tabular-nums">
							<span className="text-base font-bold">{stock.text}</span>
							<span className="text-xs text-muted-foreground">{stock.detail}</span>
						</span>
					)}
				</button>

				<div className="hidden min-w-0 items-center gap-2.5 lg:flex">
					<CategoryMark category={ingredient.category} className="size-7" />
					{editedField === 'name' ? (
						<Input
							ref={(input) => input?.focus()}
							value={draftName}
							aria-label={t('common.name')}
							onChange={(event) => setDraftName(event.target.value)}
							onBlur={commitName}
							maxLength={100}
							onKeyDown={(event) => {
								onKeyDown(event, commitName, () => setEditing(null));
								setLeftField(event.key === 'Enter' || event.key === 'Escape' ? 'name' : null);
							}}
						/>
					) : (
						<button
							ref={leftField === 'name' ? focus : undefined}
							type="button"
							onClick={() => startEditing('name')}
							aria-label={t('inventory.edit_name', { name: ingredient.name })}
							className="h-9 cursor-text truncate text-left text-base font-semibold underline-offset-4 hover:underline"
						>
							{ingredient.name}
						</button>
					)}
					{stockAlert}
				</div>
			</div>

			<div className="hidden lg:block">
				<InputGroup className="h-9 w-30 rounded-full bg-card">
					<InputGroupAddon align="inline-start">
						<InputGroupButton
							size="icon-sm"
							className="rounded-full text-muted-foreground"
							aria-label={t('inventory.remove_one', { name: ingredient.name })}
							onClick={() => press('minus')}
							disabled={ingredient.quantity <= 0}
						>
							<MinusIcon />
						</InputGroupButton>
					</InputGroupAddon>
					<InputGroupInput
						type="number"
						min={0}
						step="any"
						aria-label={t('inventory.quantity_of', { name: ingredient.name, unit: unitLabel })}
						aria-invalid={Boolean(errors.quantity)}
						aria-describedby={errors.quantity && quantityErrorId}
						value={editedField === 'quantity' ? draftQuantity : String(stock.count)}
						readOnly={!onlyBatch}
						onClick={() => onlyBatch || setDialogOpen(true)}
						onFocus={() => onlyBatch && startEditing('quantity')}
						onChange={(event) => {
							setEditing('quantity');
							setDraftQuantity(event.target.value);
						}}
						onBlur={commitQuantity}
						onKeyDown={(event) => onKeyDown(event, commitQuantity, () => setDraftQuantity(String(stock.count)))}
						className="text-center font-semibold tabular-nums"
					/>
					<InputGroupAddon align="inline-end">
						<InputGroupButton
							size="icon-sm"
							className="rounded-full bg-muted"
							aria-label={t('inventory.add_one', { name: ingredient.name })}
							onClick={() => press('plus')}
						>
							<PlusIcon />
						</InputGroupButton>
					</InputGroupAddon>
				</InputGroup>
			</div>

			<div className="hidden min-w-0 text-sm text-muted-foreground lg:block">
				<span className="block truncate">{unitLabel}</span>
				<span className="block text-xs">{stock.detail}</span>
			</div>
			<div className="hidden min-w-0 lg:block">
				{selectCell({
					field: 'category',
					options: catalogOptions.categories,
					editLabel: t('inventory.edit_category'),
					label: t(`catalog.categories.${ingredient.category}`),
					icon: categoryIcon,
				})}
			</div>
			<div className="hidden min-w-0 lg:block">
				{selectCell({
					field: 'state',
					options: catalogOptions.states,
					editLabel: t('inventory.edit_state'),
					label: (
						<>
							<StateMark state={ingredient.state} className="size-4" />
							{t(`catalog.states.${ingredient.state}`)}
						</>
					),
					icon: stateIcon,
				})}
			</div>
			{settings.tracksExpiry && (
				<button
					type="button"
					onClick={() => setDialogOpen(true)}
					aria-label={t('inventory.manage_lots', { name: ingredient.name })}
					className="hidden min-h-9 cursor-pointer flex-wrap items-center gap-x-2 gap-y-0.5 text-left lg:flex"
				>
					{expiry}
				</button>
			)}
			{showsPrices && (
				<div className="hidden min-w-0 min-[75rem]:block">
					{ingredient.price && <PriceButton ingredient={ingredient} price={ingredient.price} />}
				</div>
			)}
			<Button
				variant="ghost"
				size="icon"
				aria-label={t('common.edit_name', { name: ingredient.name })}
				onClick={() => setDialogOpen(true)}
				className="hidden lg:inline-flex"
			>
				<SlidersHorizontalIcon className="text-muted-foreground" />
			</Button>

			{errors.quantity && (
				<FieldError id={quantityErrorId} className="col-span-full">
					{errors.quantity}
				</FieldError>
			)}

			<IngredientDialog ingredient={ingredient} catalog={catalog} open={isDialogOpen} onOpenChange={setDialogOpen} />
		</li>
	);
}
