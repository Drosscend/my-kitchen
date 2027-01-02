import { CheckIcon } from 'lucide-react';
import { useState } from 'react';
import { AmountField } from '~/components/amount_field';
import { CatalogSelect } from '~/components/catalog_select';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { FormField } from '~/components/form_field';
import { MoneyField } from '~/components/money_field';
import { categoryIcon } from '~/components/option_icons';
import { ProductField } from '~/components/product_field';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { amountOfChoice, choiceOf } from '~/lib/amount_choice';
import { canExpire, defaultState, type Catalog } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { parseMoney, useMoneyFormat } from '~/lib/money';
import { search } from '~/lib/search';
import { type PantryProduct, type ReceiptLine } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useInventorySettings } from '~/lib/use_inventory_settings';

interface ReceiptLineFormProps {
	line: ReceiptLine;
	pantry: PantryProduct[];
	catalog: Catalog;
	onSave: (line: ReceiptLine) => void;
	onRemove: () => void;
}

const MAX_SUGGESTIONS = 5;

function ReceiptLineForm({ line, pantry, catalog, onSave, onRemove }: ReceiptLineFormProps) {
	const t = useTranslate();
	const options = useCatalogOptions(catalog);
	const settings = useInventorySettings();
	const format = useMoneyFormat(settings.currency);
	const [draft, setDraft] = useState(() => (line.choices.length > 0 ? { ...line, name: '' } : line));
	const [choice, setChoice] = useState(() => choiceOf(line.amount));
	const [price, setPrice] = useState(() => format.field(line.price));
	const cents = settings.tracksPrices ? parseMoney(price) : line.price;

	const suggestions = search(pantry, draft.name, ({ name }) => [name])
		.slice(0, MAX_SUGGESTIONS)
		.map(({ name, category, state }) => ({
			name,
			category,
			state,
			amount: line.amount,
			expiryKind: null,
			ingredient: null,
		}));

	function pick({ name, state }: { name: string; state: string }) {
		const product = pantry.find((candidate) => candidate.name === name && candidate.state === state);

		if (product) {
			setDraft({
				...draft,
				name,
				productId: product.id,
				itemId: null,
				category: product.category,
				state: product.state,
				isFood: canExpire(product.category),
			});
		}
	}

	function changeCategory(category: ReceiptLine['category']) {
		const keepsState = canExpire(category) && canExpire(draft.category);

		setDraft({
			...draft,
			category,
			state: keepsState ? draft.state : defaultState(catalog, category),
			isFood: canExpire(category),
		});
	}

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();

				if (cents !== null && draft.name.trim()) {
					onSave({
						...draft,
						name: draft.name.trim(),
						amount: amountOfChoice(choice),
						price: cents,
						isSure: true,
						choices: [],
					});
				}
			}}
			className="flex flex-col gap-4"
		>
			<p className="-mt-2 font-mono text-sm break-words text-muted-foreground">{line.text}</p>
			<ProductField
				name={draft.name}
				suggestions={suggestions}
				onNameChange={(name) =>
					setDraft({ ...draft, name, productId: null, itemId: null, isFood: canExpire(draft.category) })
				}
				onPick={pick}
			/>
			{draft.productId === null && (
				<div data-dated={canExpire(draft.category) ? '' : undefined} className="grid gap-3 data-dated:grid-cols-2">
					<FormField label={t('common.category')}>
						<CatalogSelect
							options={options.categories}
							value={draft.category}
							icon={categoryIcon}
							onValueChange={changeCategory}
						/>
					</FormField>
					{canExpire(draft.category) && (
						<FormField label={t('common.state')}>
							<CatalogSelect
								options={options.states}
								value={draft.state}
								onValueChange={(state) => setDraft({ ...draft, state })}
							/>
						</FormField>
					)}
				</div>
			)}
			<AmountField choice={choice} catalog={catalog} measure={null} onChange={setChoice} />
			{settings.tracksPrices && (
				<MoneyField
					label={t('receipts.price')}
					value={price}
					symbol={format.symbol}
					error={cents === null ? t('spending.invalid_amount') : undefined}
					onChange={setPrice}
				/>
			)}
			<Button type="submit" size="lg" disabled={cents === null || !draft.name.trim()}>
				<CheckIcon data-icon="inline-start" />
				{t('common.save')}
			</Button>
			<Button variant="link" className="self-center text-destructive" onClick={onRemove}>
				{t('receipts.remove_line')}
			</Button>
		</form>
	);
}

export function ReceiptLineDialog({
	line,
	onClose,
	...form
}: Omit<ReceiptLineFormProps, 'line'> & { line: ReceiptLine | null; onClose: () => void }) {
	const t = useTranslate();

	return (
		<DialogSheet open={line !== null} onOpenChange={(isOpen) => isOpen || onClose()}>
			<DialogSheetContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="pr-8 text-xl font-extrabold">{t('receipts.edit_line')}</DialogTitle>
				</DialogHeader>
				{line && <ReceiptLineForm line={line} {...form} />}
			</DialogSheetContent>
		</DialogSheet>
	);
}
