import {
	Autocomplete,
	AutocompleteContent,
	AutocompleteInput,
	AutocompleteItem,
	AutocompleteList,
} from '@ui-sdk/react/autocomplete';
import { type RefObject } from 'react';
import { plural } from '#core/text';
import { FormField } from '~/components/form_field';
import { categoryIcon } from '~/components/option_icons';
import { StateMark } from '~/components/state_mark';
import { Input } from '~/components/ui/input';
import { type Product } from '~/lib/product';
import { useQuantityFormat } from '~/lib/quantities';

interface ProductFieldProps {
	name: string;
	suggestions: Product[];
	error?: string;
	inputRef: RefObject<HTMLInputElement | null>;
	onNameChange: (name: string) => void;
	onPick: (product: Product) => void;
	onBlur: () => void;
}

function suggestionId({ name, state }: Product) {
	return `${name}:${state}`;
}

export function ProductField({ name, suggestions, error, inputRef, onNameChange, onPick, onBlur }: ProductFieldProps) {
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
		<FormField label="Nom" error={error}>
			<Autocomplete
				filter={false}
				value={name}
				onValueChange={(value, { item }) => change(value, item?.value)}
				announcement={() => plural(suggestions.length, 'suggestion')}
			>
				<AutocompleteInput
					ref={inputRef}
					render={<Input />}
					placeholder="Ex : Beurre doux"
					maxLength={100}
					required
					onBlur={onBlur}
				/>
				{suggestions.length > 0 && (
					<AutocompleteContent
						sideOffset={6}
						className="w-(--anchor-width) rounded-lg bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10"
					>
						<AutocompleteList>
							{suggestions.map((product) => (
								<AutocompleteItem
									key={suggestionId(product)}
									value={suggestionId(product)}
									label={product.name}
									className="flex h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-base outline-none data-highlighted:bg-accent lg:h-10 lg:text-sm"
								>
									{categoryIcon(product.category)}
									<span className="min-w-0 flex-1 truncate font-semibold">{product.name}</span>
									{product.ingredient && (
										<span className="flex items-center gap-1.5 text-xs text-muted-foreground">
											{product.ingredient.state === 'frozen' && (
												<>
													<StateMark state="frozen" className="size-3.5" />
													<span className="sr-only">Congelé</span>
												</>
											)}
											{product.ingredient.quantity > 0
												? format.withUnit(product.ingredient.quantity, product.ingredient.unit)
												: 'Épuisé'}
										</span>
									)}
								</AutocompleteItem>
							))}
						</AutocompleteList>
					</AutocompleteContent>
				)}
			</Autocomplete>
		</FormField>
	);
}
