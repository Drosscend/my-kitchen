import { Autocomplete, AutocompleteInput } from '@ui-sdk/react/autocomplete';
import { type RefObject } from 'react';
import { FormField } from '~/components/form_field';
import { ProductSuggestions } from '~/components/product_suggestions';
import { StateMark } from '~/components/state_mark';
import { Input } from '~/components/ui/input';
import { type Product } from '~/lib/product';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';

interface ProductFieldProps {
	name: string;
	suggestions: Product[];
	error?: string;
	inputRef?: RefObject<HTMLInputElement | null>;
	onNameChange: (name: string) => void;
	onPick: (product: Product) => void;
}

function suggestionId({ name, state }: Product) {
	return `${name}:${state}`;
}

export function ProductField({ name, suggestions, error, inputRef, onNameChange, onPick }: ProductFieldProps) {
	const t = useTranslate();
	const format = useQuantityFormat();

	function change(value: string, picked?: string) {
		const product = suggestions.find((suggestion) => suggestionId(suggestion) === picked);

		if (product) {
			onPick(product);
		} else {
			onNameChange(value);
		}
	}

	return (
		<FormField label={t('common.name')} error={error}>
			<Autocomplete
				filter={false}
				value={name}
				onValueChange={(value, { item }) => change(value, item?.value)}
				announcement={() => t('common.suggestion_count', { count: suggestions.length })}
			>
				<AutocompleteInput
					ref={inputRef}
					render={<Input />}
					placeholder={t('inventory.name_example')}
					maxLength={100}
					required
				/>
				<ProductSuggestions
					suggestions={suggestions.map((product) => ({
						id: suggestionId(product),
						name: product.name,
						category: product.category,
						detail: product.ingredient && (
							<>
								{product.ingredient.state === 'frozen' && (
									<>
										<StateMark state="frozen" className="size-3.5" />
										<span className="sr-only">{t('catalog.states.frozen')}</span>
									</>
								)}
								{product.ingredient.quantity > 0 ? format.stock(product.ingredient) : t('inventory.out_of_stock')}
							</>
						),
					}))}
				/>
			</Autocomplete>
		</FormField>
	);
}
