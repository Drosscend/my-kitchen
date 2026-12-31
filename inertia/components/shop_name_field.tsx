import { Autocomplete, AutocompleteInput, AutocompleteItem } from '@ui-sdk/react/autocomplete';
import { FormField } from '~/components/form_field';
import { ShopMark } from '~/components/shop_mark';
import { ShopName } from '~/components/shop_name';
import { SuggestionList } from '~/components/suggestion_list';
import { Input } from '~/components/ui/input';
import { shopLabel } from '~/lib/shop';
import { type Shop } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';

interface ShopNameFieldProps {
	name: string;
	suggestions: Shop[];
	onNameChange: (name: string) => void;
	onPick: (shop: Shop) => void;
}

export function ShopNameField({ name, suggestions, onNameChange, onPick }: ShopNameFieldProps) {
	const t = useTranslate();

	function change(value: string, picked?: string) {
		const shop = suggestions.find((suggestion) => shopLabel(suggestion) === picked);

		if (shop) {
			onPick(shop);
		} else {
			onNameChange(value);
		}
	}

	return (
		<FormField label={t('spending.shop')}>
			<Autocomplete
				filter={false}
				openOnFocus
				value={name}
				onValueChange={(value, { item }) => change(value, item?.value)}
				announcement={() => t('common.suggestion_count', { count: suggestions.length })}
			>
				<AutocompleteInput ref={(input) => input?.focus()} render={<Input />} maxLength={60} className="h-12" />
				{suggestions.length > 0 && (
					<SuggestionList>
						{suggestions.map((shop) => (
							<AutocompleteItem
								key={shopLabel(shop)}
								value={shopLabel(shop)}
								label={shop.name}
								className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 py-1 text-base outline-none data-highlighted:bg-accent lg:min-h-10 lg:text-sm"
							>
								<ShopMark name={shop.name} className="size-7" />
								<span className="min-w-0 flex-1 leading-snug font-semibold">
									<ShopName shop={shop} />
								</span>
							</AutocompleteItem>
						))}
					</SuggestionList>
				)}
			</Autocomplete>
		</FormField>
	);
}
