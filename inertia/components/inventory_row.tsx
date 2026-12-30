import { usePage } from '@inertiajs/react';
import { MinusIcon, PlusIcon, SlidersHorizontalIcon } from 'lucide-react';
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { readableUnit, roundQuantity } from '#core/quantity';
import { CatalogSelect } from '~/components/catalog_select';
import { CategoryMark } from '~/components/category_mark';
import { ExpiryStamp } from '~/components/expiry_stamp';
import { useDeparture } from '~/components/flights';
import { IngredientDialog } from '~/components/ingredient_dialog';
import { categoryIcon, stateIcon } from '~/components/option_icons';
import { PriceDialog } from '~/components/price_dialog';
import { ShoppingSlip } from '~/components/shopping_slip';
import { SlammedStamp } from '~/components/slammed_stamp';
import { StateMark } from '~/components/state_mark';
import { Button } from '~/components/ui/button';
import { FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '~/components/ui/input-group';
import { type Catalog, type Ingredient } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { type UnitPrice, usePriceFormat } from '~/lib/prices';
import { useQuantityFormat } from '~/lib/quantities';
import { stockStep } from '~/lib/stock_step';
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
	const { errors, update, updateField, adjust } = useIngredientActions(ingredient);
	const catalogOptions = useCatalogOptions(catalog);
	const t = useTranslate();
	const { props, flash } = usePage();
	const { locale } = props;
	const format = useQuantityFormat();
	const readable = readableUnit(ingredient.quantity, ingredient.unit, locale);
	const shownQuantity = roundQuantity(ingredient.quantity / readable.scale);
	const unitLabel = format.unitLabel({ ...ingredient, unit: readable.unit }, shownQuantity);
	const [isDialogOpen, setDialogOpen] = useState(false);
	const [editedField, setEditing] = useState<EditableField>(null);
	const [leftField, setLeftField] = useState<EditableField>(null);
	const quantityErrorId = useId();
	const [draftName, setDraftName] = useState(ingredient.name);
	const [draftQuantity, setDraftQuantity] = useState(String(shownQuantity));
	const isFrozen = ingredient.state === 'frozen';
	const isOut = ingredient.quantity === 0;
	const isJustListed = flash.listed?.isAdded === true && flash.listed.ingredientId === ingredient.id;

	const row = useDeparture(isJustListed, {
		to: 'shopping',
		content: <ShoppingSlip name={ingredient.name} />,
	});

	function startEditing(field: EditableField) {
		setDraftName(ingredient.name);
		setDraftQuantity(String(shownQuantity));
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

	function commitQuantity() {
		const quantity = roundQuantity(Number(draftQuantity) * readable.scale);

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
			{settings.tracksExpiry && !isOut && <ExpiryStamp {...ingredient} />}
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
			{ingredient.isLowStock && !isOut && (
				<span className="shrink-0 px-0.75 text-[13px] font-bold text-destructive [--highlight-color:var(--color-tomato)] highlight">
					{t('inventory.low_stock')}
				</span>
			)}
		</>
	);

	return (
		<li
			ref={row}
			className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 px-3.5 py-2.75 transition-colors hover:bg-muted/60 lg:grid-cols-(--row-columns) lg:px-5 lg:py-1.75 xl:gap-x-4"
		>
			<div className="min-w-0">
				<button
					type="button"
					onClick={() => setDialogOpen(true)}
					className="flex w-full min-w-0 items-center gap-2.5 text-left lg:hidden"
				>
					<CategoryMark category={ingredient.category} className="size-7" />
					<span className="flex min-w-0 flex-col items-start gap-1">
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
							className="h-9 cursor-text truncate text-left text-[15px] font-semibold underline-offset-4 hover:underline"
						>
							{ingredient.name}
						</button>
					)}
					{stockAlert}
				</div>
			</div>

			<div className="flex flex-col items-center lg:flex-row lg:gap-1.5">
				<InputGroup className="h-9 w-30 rounded-full bg-card max-lg:h-8 max-lg:w-auto max-lg:border-transparent max-lg:bg-transparent max-lg:shadow-none">
					<InputGroupAddon align="inline-start" className="max-lg:pl-0">
						<InputGroupButton
							size="icon-sm"
							className="rounded-full text-muted-foreground max-lg:size-7"
							aria-label={t('inventory.remove_one', { name: ingredient.name })}
							onClick={() => adjust(-stockStep(ingredient, 'minus'))}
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
						value={editedField === 'quantity' ? draftQuantity : String(shownQuantity)}
						onFocus={() => startEditing('quantity')}
						onChange={(event) => {
							setEditing('quantity');
							setDraftQuantity(event.target.value);
						}}
						onBlur={commitQuantity}
						onKeyDown={(event) => onKeyDown(event, commitQuantity, () => setDraftQuantity(String(shownQuantity)))}
						className="text-center font-semibold tabular-nums max-lg:w-11 max-lg:flex-none max-lg:px-0! max-lg:text-base max-lg:font-bold"
					/>
					<InputGroupAddon align="inline-end" className="max-lg:pr-0">
						<InputGroupButton
							size="icon-sm"
							className="rounded-full bg-muted max-lg:size-7"
							aria-label={t('inventory.add_one', { name: ingredient.name })}
							onClick={() => adjust(stockStep(ingredient, 'plus'))}
						>
							<PlusIcon />
						</InputGroupButton>
					</InputGroupAddon>
				</InputGroup>
				<span className="-mt-0.5 text-[11px] leading-none text-muted-foreground lg:hidden">{unitLabel}</span>
			</div>

			<span className="hidden truncate text-sm text-muted-foreground lg:block">{unitLabel}</span>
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
