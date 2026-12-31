import { Form, useHttp } from '@adonisjs/inertia/react';
import { type Page } from '@inertiajs/core';
import { usePage } from '@inertiajs/react';
import { CheckIcon, PlusIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { daysUntil } from '#core/dates';
import { AddedList, type Addition } from '~/components/added_list';
import { AmountField } from '~/components/amount_field';
import { CatalogSelect } from '~/components/catalog_select';
import { Chip } from '~/components/chip';
import { ExpiryChoice } from '~/components/expiry_choice';
import { ExpiryStamp } from '~/components/expiry_stamp';
import { FormField } from '~/components/form_field';
import { categoryIcon, stateIcon } from '~/components/option_icons';
import { ProductField } from '~/components/product_field';
import { ProductSummary } from '~/components/product_summary';
import { Button } from '~/components/ui/button';
import { Field, FieldTitle } from '~/components/ui/field';
import { ToggleGroup } from '~/components/ui/toggle-group';
import { amountOfChoice, choiceOf, type AmountChoice } from '~/lib/amount_choice';
import { defaultState, type Catalog, type CommonProduct, type Ingredient } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { findStocked, inState, newProduct, suggestProducts, type Product } from '~/lib/product';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { VISIT_OPTIONS } from '~/lib/use_ingredient_actions';
import { useInventorySettings } from '~/lib/use_inventory_settings';

interface Draft {
	name: string;
	/**
	 * Null while the name is being typed.
	 */
	product: Product | null;
	choice: AmountChoice | null;
	/**
	 * Undefined until chosen, null for no date.
	 */
	expiresOn: string | null | undefined;
	step: 'product' | 'batch';
	missing: 'category' | 'date' | null;
}

const EMPTY_DRAFT: Draft = {
	name: '',
	product: null,
	choice: null,
	expiresOn: undefined,
	step: 'product',
	missing: null,
};

function draftOf(product: Product): Draft {
	return {
		name: product.name,
		product,
		choice: choiceOf(product.amount),
		expiresOn: product.state === 'fresh' ? undefined : null,
		step: product.category === '' ? 'product' : 'batch',
		missing: null,
	};
}

interface IngredientFormProps {
	ingredients: Ingredient[];
	catalog: Catalog;
	commonProducts: CommonProduct[];
}

export function IngredientForm({ ingredients, catalog, commonProducts }: IngredientFormProps) {
	const household = useHousehold();
	const settings = useInventorySettings();
	const { today } = usePage().props;
	const options = useCatalogOptions(catalog);
	const format = useQuantityFormat();
	const t = useTranslate();
	const nameInput = useRef<HTMLInputElement>(null);
	const [draft, setDraft] = useState(EMPTY_DRAFT);
	const [additions, setAdditions] = useState<Addition[]>([]);
	const [addedName, setAddedName] = useState<string | null>(null);
	const { name, product, choice, expiresOn, step, missing } = draft;
	const filing = useHttp({ route: 'inventory.filing', routeParams: { household: household.id } });
	const ingredient = product?.ingredient;
	const isJustAdded = Boolean(addedName) && !name;

	function change(changes: Partial<Draft>) {
		setDraft({ ...draft, ...changes });
	}

	function changeProduct(next: Product) {
		change({
			product: next,
			expiresOn: next.state === 'fresh' ? undefined : null,
			missing: null,
		});
	}

	function changeState(nextState: string) {
		if (product && nextState !== product.state) {
			const next = inState(product, nextState, ingredients);

			if (next.ingredient) {
				setDraft({ ...draftOf(next), step: 'product' });
			} else {
				changeProduct(next);
			}
		}
	}

	/**
	 * A guess stays on this step, its category already chosen, for the person to check.
	 */
	async function identify() {
		if (!name.trim()) {
			return;
		}

		const stocked = findStocked(name, ingredients);

		if (stocked) {
			setDraft(draftOf(stocked));

			return;
		}

		filing.transform(() => ({ name }));

		const filed = await filing
			.submit()
			.then((answer) => answer.product)
			.catch(() => null);

		const next: Draft = {
			...draftOf(newProduct(name, filed)),
			step: filed && !filed.isGuess ? 'batch' : 'product',
		};

		setDraft((current) => (current.name === name ? next : current));
	}

	function isComplete() {
		if (!product) {
			void identify();

			return false;
		}

		if (product.category === '') {
			change({ missing: 'category' });

			return false;
		}

		if (step === 'product') {
			change({ step: 'batch' });

			return false;
		}

		if (settings.tracksExpiry && expiresOn === undefined) {
			change({ missing: 'date' });

			return false;
		}

		return true;
	}

	function remember(page: Page) {
		if (page.flash.error || !product || !choice) {
			return;
		}

		if (page.flash.stored) {
			setAdditions([
				{
					ingredientId: page.flash.stored.id,
					amount: amountOfChoice(choice),
					expiresOn: expiresOn ?? null,
				},
				...additions,
			]);
		}

		flushSync(() => {
			setDraft(EMPTY_DRAFT);
			setAddedName(product.name);
		});
		setTimeout(() => setAddedName(null), 1600);
		nameInput.current?.focus();
	}

	function submitLabel() {
		if (isJustAdded) {
			return (
				<>
					<CheckIcon data-icon="inline-start" />
					<span className="truncate">{t('inventory.added', { name: addedName })}</span>
				</>
			);
		}

		if (step === 'batch' && choice) {
			return (
				<>
					<PlusIcon data-icon="inline-start" />
					{t('inventory.add_amount', { amount: format.amount(amountOfChoice(choice)) })}
				</>
			);
		}

		return t('inventory.next');
	}

	return (
		<>
			<Form
				route="inventory.store"
				routeParams={{ household: household.id }}
				options={VISIT_OPTIONS}
				transform={() => ({
					name: product?.name,
					...(choice && amountOfChoice(choice)),
					category: product?.category,
					state: product?.state,
					expiresOn,
				})}
				onBefore={isComplete}
				onSuccess={remember}
				className="flex flex-col gap-5"
			>
				{({ errors, processing }) => (
					<>
						{step === 'product' && (
							<div className="flex flex-col gap-3">
								<ProductField
									name={name}
									suggestions={product ? [] : suggestProducts(name, ingredients, commonProducts)}
									error={errors.name}
									inputRef={nameInput}
									onNameChange={(value) => setDraft({ ...EMPTY_DRAFT, name: value })}
									onPick={(picked) => setDraft(draftOf(picked))}
								/>

								{product && !ingredient && (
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
												})
											}
										/>
									</FormField>
								)}

								{product && (
									<Field>
										<FieldTitle id="new-state">{t('common.state')}</FieldTitle>
										<ToggleGroup
											variant="outline"
											spacing={1}
											aria-labelledby="new-state"
											value={[product.state]}
											onValueChange={(pressed) => pressed[0] && changeState(pressed[0])}
											className="flex-wrap"
										>
											{options.states.map(({ value, label }) => (
												<Chip key={value} value={value} className="px-2.5">
													{stateIcon(value)}
													{label}
												</Chip>
											))}
										</ToggleGroup>
									</Field>
								)}
							</div>
						)}

						{step === 'batch' && product && choice && (
							<div className="flex flex-col gap-5">
								<ProductSummary product={product} onEdit={() => change({ step: 'product' })} />
								<AmountField
									choice={choice}
									catalog={catalog}
									measure={
										ingredient && ingredient.quantity > 0 && ingredient.unit !== 'piece' ? ingredient.unit : null
									}
									error={errors.quantity}
									onChange={(next) => change({ choice: next })}
								/>
								{settings.tracksExpiry && (
									<Field data-invalid={missing === 'date' || Boolean(errors.expiresOn)}>
										<div className="flex h-6 items-center justify-between">
											<FieldTitle>{t('expiry.label')}</FieldTitle>
											{expiresOn && (
												<ExpiryStamp expiryStatus="ok" expiresOn={expiresOn} daysLeft={daysUntil(expiresOn, today)} />
											)}
										</div>
										<ExpiryChoice
											label={t('expiry.label')}
											state={product.state}
											error={missing === 'date' ? t('expiry.missing') : errors.expiresOn}
											expiresOn={expiresOn}
											onChange={(date) => change({ expiresOn: date, missing: null })}
										/>
									</Field>
								)}
							</div>
						)}

						<Button
							type="submit"
							size="lg"
							disabled={processing || filing.processing}
							data-added={isJustAdded ? '' : undefined}
							className="w-full data-added:bg-sage data-added:text-foreground"
						>
							{submitLabel()}
						</Button>
						<output className="sr-only">{addedName && t('inventory.added', { name: addedName })}</output>
					</>
				)}
			</Form>
			<AddedList additions={additions} ingredients={ingredients} catalog={catalog} />
		</>
	);
}
