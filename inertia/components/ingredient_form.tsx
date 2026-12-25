import { Form } from '@adonisjs/inertia/react';
import { type Page } from '@inertiajs/core';
import { usePage } from '@inertiajs/react';
import { CheckIcon, MinusIcon, PlusIcon } from 'lucide-react';
import { type KeyboardEvent, type MouseEvent, type RefObject, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { daysUntil } from '#core/dates';
import { AddedList, type Addition } from '~/components/added_list';
import { CatalogSelect } from '~/components/catalog_select';
import { ExpiryChoice } from '~/components/expiry_choice';
import { ExpiryStamp } from '~/components/expiry_stamp';
import { FormField } from '~/components/form_field';
import { categoryIcon, stateIcon } from '~/components/option_icons';
import { ProductField } from '~/components/product_field';
import { ProductSummary } from '~/components/product_summary';
import { Button } from '~/components/ui/button';
import { Field, FieldTitle } from '~/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '~/components/ui/input-group';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { defaultState, type Catalog, type CommonProduct, type Ingredient } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { inState, recognizeProduct, suggestProducts, type Product } from '~/lib/product';
import { usesTouch } from '~/lib/touch';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { VISIT_OPTIONS } from '~/lib/use_ingredient_actions';

interface Draft {
	name: string;
	/**
	 * Null while the name is being typed.
	 */
	product: Product | null;
	quantity: string;
	/**
	 * Undefined until chosen, null for no date.
	 */
	expiresOn: string | null | undefined;
	isEditing: boolean;
	missing: 'category' | 'date' | null;
}

const EMPTY_DRAFT: Draft = {
	name: '',
	product: null,
	quantity: '',
	expiresOn: undefined,
	isEditing: false,
	missing: null,
};

/**
 * On a touch screen, the keyboard key only puts the keyboard away: the rest of the form is picked by touch.
 */
function closeKeyboardOnEnter(event: KeyboardEvent<HTMLInputElement>) {
	if (event.key === 'Enter' && usesTouch()) {
		event.preventDefault();
		event.currentTarget.blur();
	}
}

function draftOf(product: Product): Draft {
	return {
		name: product.name,
		product,
		quantity: product.quantity === null ? '' : String(product.quantity),
		expiresOn: product.state === 'fresh' ? undefined : null,
		isEditing: product.category === '',
		missing: null,
	};
}

interface IngredientFormProps {
	ingredients: Ingredient[];
	catalog: Catalog;
	commonProducts: CommonProduct[];
	nameInput: RefObject<HTMLInputElement | null>;
}

export function IngredientForm({ ingredients, catalog, commonProducts, nameInput }: IngredientFormProps) {
	const household = useHousehold();
	const { today } = usePage().props;
	const options = useCatalogOptions(catalog);
	const t = useTranslate();
	const [draft, setDraft] = useState(EMPTY_DRAFT);
	const [additions, setAdditions] = useState<Addition[]>([]);
	const [addedName, setAddedName] = useState<string | null>(null);
	const quantityInput = useRef<HTMLInputElement>(null);
	const { name, product, quantity, expiresOn, isEditing, missing } = draft;
	const state = product?.state ?? 'fresh';
	const ingredient = product?.ingredient;
	const quantityStep = product?.quantity ?? 1;
	const isSummaryShown = product !== null && product.category !== '' && (Boolean(ingredient) || !isEditing);
	const isEditingProduct = product !== null && isEditing;
	const isJustAdded = Boolean(addedName) && !name;

	function change(changes: Partial<Draft>) {
		setDraft({ ...draft, ...changes });
	}

	function recognize() {
		setDraft((current) => {
			if (current.product || !current.name.trim()) {
				return current;
			}

			const recognized = draftOf(recognizeProduct(current.name, ingredients, commonProducts));

			return current.expiresOn === undefined ? recognized : { ...recognized, expiresOn: current.expiresOn };
		});
	}

	function leaveName() {
		// Unfolding the product moves the buttons: the one being pressed gets its click first.
		if (document.querySelector('button:active')) {
			window.addEventListener('click', recognize, { once: true });
		} else {
			recognize();
		}
	}

	function adopt(next: Product) {
		flushSync(() => setDraft(draftOf(next)));

		// The keyboard goes down with the pick rather than at the next press, when the sheet would drop under the finger.
		if (usesTouch()) {
			nameInput.current?.blur();
		} else if (next.category !== '') {
			quantityInput.current?.select();
		}
	}

	function changeProduct(next: Product, changes: Partial<Draft> = {}) {
		change({
			...changes,
			product: next,
			expiresOn: next.state === 'fresh' ? undefined : null,
			missing: null,
		});
	}

	function changeState(nextState: string) {
		if (product && nextState !== product.state) {
			const next = inState(product, nextState, ingredients, commonProducts);

			if (next.ingredient) {
				setDraft(draftOf(next));
			} else {
				changeProduct(next, { isEditing: !product.ingredient });
			}
		}
	}

	function keepQuantityFocus(event: MouseEvent) {
		// A typed quantity nudged with a button keeps its keyboard, hence the sheet, in place.
		if (document.activeElement === quantityInput.current) {
			event.preventDefault();
		}
	}

	function changeQuantity(by: number) {
		change({ quantity: String(Math.round((Number(quantity) + by) * 1000) / 1000) });
	}

	function isComplete() {
		if (!product) {
			if (name.trim()) {
				adopt(recognizeProduct(name, ingredients, commonProducts));
			}

			return false;
		}

		if (product.category === '') {
			change({ missing: 'category' });

			return false;
		}

		if (expiresOn === undefined) {
			change({ missing: 'date' });

			return false;
		}

		return true;
	}

	function remember(page: Page) {
		if (page.flash.error || !product) {
			return;
		}

		if (page.flash.stored) {
			setAdditions([
				{
					ingredientId: page.flash.stored.id,
					quantity: Number(quantity),
					unit: product.unit,
					expiresOn: expiresOn ?? null,
				},
				...additions,
			]);
		}

		setDraft(EMPTY_DRAFT);
		setAddedName(product.name);
		setTimeout(() => setAddedName(null), 1600);
		nameInput.current?.focus();
	}

	return (
		<>
			<Form
				route="inventory.store"
				routeParams={{ household: household.id }}
				options={VISIT_OPTIONS}
				transform={() => ({
					name: product?.name,
					quantity,
					unit: product?.unit,
					category: product?.category,
					state,
					expiresOn,
					expiryKind: product?.expiryKind ?? undefined,
				})}
				onBefore={isComplete}
				onSuccess={remember}
				className="flex flex-col gap-5"
			>
				{({ errors, processing }) => (
					<>
						<div className="flex flex-col gap-3">
							<ProductField
								name={name}
								suggestions={product ? [] : suggestProducts(name, ingredients, commonProducts)}
								error={errors.name}
								inputRef={nameInput}
								onNameChange={(value) => setDraft({ ...EMPTY_DRAFT, name: value })}
								onPick={adopt}
								onBlur={leaveName}
							/>

							{isSummaryShown && (
								<ProductSummary
									product={product}
									state={state}
									isEditing={isEditing}
									onToggleEditing={() => change({ isEditing: !isEditing })}
								/>
							)}

							{isEditingProduct && !ingredient && (
								<FormField
									label={t('common.category')}
									error={missing === 'category' ? t('inventory.choose_category') : errors.category}
								>
									<CatalogSelect
										options={options.categories}
										value={product.category}
										icon={categoryIcon}
										onValueChange={(category) =>
											changeProduct({
												...product,
												category,
												state: defaultState(catalog, category),
												expiryKind: null,
											})
										}
									/>
								</FormField>
							)}

							{isEditingProduct && (
								<Field>
									<FieldTitle id="new-state">{t('common.state')}</FieldTitle>
									<ToggleGroup
										variant="outline"
										spacing={1}
										aria-labelledby="new-state"
										value={[state]}
										onValueChange={(pressed) => pressed[0] && changeState(pressed[0])}
									>
										{options.states.map(({ value, label }) => (
											<ToggleGroupItem
												key={value}
												value={value}
												className="rounded-full bg-card px-2 text-xs font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground sm:px-3 sm:text-[13px]"
											>
												{stateIcon(value)}
												{label}
											</ToggleGroupItem>
										))}
									</ToggleGroup>
								</Field>
							)}
						</div>

						<FormField label={t('common.quantity')} error={errors.quantity}>
							<InputGroup>
								<InputGroupInput
									ref={quantityInput}
									type="number"
									inputMode="decimal"
									enterKeyHint="done"
									min={0}
									step="any"
									required={product !== null}
									value={quantity}
									onFocus={(event) => event.target.select()}
									onKeyDown={closeKeyboardOnEnter}
									onChange={(event) => change({ quantity: event.target.value })}
									className="tabular-nums"
								/>
								<InputGroupAddon align="inline-end" className="gap-1">
									{ingredient ? (
										<span className="px-2">{t(`catalog.units.${ingredient.unit}`, { count: 2 })}</span>
									) : (
										<CatalogSelect
											ariaLabel={t('common.unit')}
											options={options.units}
											value={product?.unit ?? 'piece'}
											onValueChange={(unit) => product && change({ product: { ...product, unit, quantity: null } })}
											triggerClassName="border-0 px-2 shadow-none"
										/>
									)}
									<InputGroupButton
										size="icon-sm"
										aria-label={t('inventory.decrease')}
										disabled={Number(quantity) <= quantityStep}
										onMouseDown={keepQuantityFocus}
										onClick={() => changeQuantity(-quantityStep)}
										className="rounded-full bg-muted"
									>
										<MinusIcon />
									</InputGroupButton>
									<InputGroupButton
										size="icon-sm"
										aria-label={t('inventory.increase')}
										onMouseDown={keepQuantityFocus}
										onClick={() => changeQuantity(quantityStep)}
										className="rounded-full bg-muted"
									>
										<PlusIcon />
									</InputGroupButton>
								</InputGroupAddon>
							</InputGroup>
						</FormField>

						<Field data-invalid={missing === 'date' || Boolean(errors.expiresOn)}>
							<div className="flex h-6 items-center justify-between">
								<FieldTitle>{t('expiry.label')}</FieldTitle>
								{expiresOn && (
									<ExpiryStamp expiryStatus="ok" expiresOn={expiresOn} daysLeft={daysUntil(expiresOn, today)} />
								)}
							</div>
							<ExpiryChoice
								key={additions.length}
								label={t('expiry.label')}
								state={state}
								error={missing === 'date' ? t('expiry.missing') : errors.expiresOn}
								expiresOn={expiresOn}
								onChange={(date) => change({ expiresOn: date, missing: null })}
							/>
						</Field>

						<Button
							type="submit"
							size="lg"
							disabled={processing}
							data-added={isJustAdded ? '' : undefined}
							className="w-full data-added:bg-sage data-added:text-foreground"
						>
							{isJustAdded ? (
								<>
									<CheckIcon data-icon="inline-start" />
									<span className="truncate">{t('inventory.added', { name: addedName })}</span>
								</>
							) : (
								<>
									<PlusIcon data-icon="inline-start" />
									{t('common.add')}
								</>
							)}
						</Button>
						<output className="sr-only">{addedName && t('inventory.added', { name: addedName })}</output>
					</>
				)}
			</Form>
			<AddedList additions={additions} ingredients={ingredients} catalog={catalog} />
		</>
	);
}
