import { Autocomplete, AutocompleteInput, AutocompleteItem } from '@ui-sdk/react/autocomplete';
import { ChevronDownIcon } from 'lucide-react';
import { useState } from 'react';
import { SuggestionList } from '~/components/suggestion_list';
import { Input } from '~/components/ui/input';
import { sizesFor, typedSize, type AmountChoice } from '~/lib/amount_choice';
import { useTranslate } from '~/lib/translate';

interface SizeFieldProps {
	choice: AmountChoice;
	sizeLabel: (size: number | null) => string;
	onChange: (choice: AmountChoice) => void;
}

export function SizeField({ choice, sizeLabel, onChange }: SizeFieldProps) {
	const t = useTranslate();
	const [draft, setDraft] = useState<string | null>(null);
	const options = sizesFor(choice);

	function type(text: string, picked?: string) {
		if (picked !== undefined) {
			setDraft(null);
			onChange({ ...choice, size: picked === '' ? null : Number(picked) });

			return;
		}

		setDraft(text);
		const typed = typedSize(text, choice.sizeUnit);

		if (typed) {
			onChange({ ...choice, ...typed });
		} else if (!text.trim() && choice.kind !== 'loose') {
			onChange({ ...choice, size: null });
		}
	}

	return (
		<Autocomplete
			filter={false}
			openOnFocus
			value={draft ?? sizeLabel(choice.size)}
			onValueChange={(text, { item }) => type(text, item?.value)}
		>
			<div className="relative">
				<AutocompleteInput
					render={<Input />}
					disabled={choice.kind === 'piece'}
					aria-label={t('inventory.amount.size')}
					onFocus={(event) => event.target.select()}
					onBlur={() => setDraft(null)}
					className="h-11 bg-card pr-8 text-base tabular-nums md:text-base"
				/>
				<ChevronDownIcon
					aria-hidden
					className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
				/>
			</div>
			<SuggestionList>
				{options.map((size) => (
					<AutocompleteItem
						key={size}
						value={size === null ? '' : String(size)}
						label={sizeLabel(size)}
						data-chosen={size === choice.size ? '' : undefined}
						className="flex h-9.5 cursor-pointer items-center rounded-md px-2.5 text-base outline-none data-chosen:font-semibold data-highlighted:bg-accent"
					>
						{sizeLabel(size)}
					</AutocompleteItem>
				))}
			</SuggestionList>
		</Autocomplete>
	);
}
