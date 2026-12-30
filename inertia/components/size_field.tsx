import {
	Autocomplete,
	AutocompleteContent,
	AutocompleteInput,
	AutocompleteItem,
	AutocompleteList,
} from '@ui-sdk/react/autocomplete';
import { ChevronDownIcon } from 'lucide-react';
import { useState } from 'react';
import { Input } from '~/components/ui/input';
import { sizesFor, typedSize, type AmountChoice } from '~/lib/amount_choice';
import { usesTouch } from '~/lib/touch';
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
			openOnFocus={!usesTouch()}
			value={draft ?? sizeLabel(choice.size)}
			onValueChange={(text, { item }) => type(text, item?.value)}
		>
			<div className="relative">
				<AutocompleteInput
					render={<Input />}
					disabled={choice.kind === 'piece'}
					aria-label={t('inventory.amount.size')}
					inputMode={usesTouch() ? 'decimal' : 'text'}
					onFocus={(event) => event.target.select()}
					onBlur={() => setDraft(null)}
					className="h-11 bg-card pr-8 text-base tabular-nums"
				/>
				<ChevronDownIcon
					aria-hidden
					className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
				/>
			</div>
			<AutocompleteContent
				sideOffset={6}
				className="max-h-64 w-(--anchor-width) overflow-y-auto rounded-lg bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10"
			>
				<AutocompleteList>
					{options.map((size) => (
						<AutocompleteItem
							key={size}
							value={size === null ? '' : String(size)}
							label={sizeLabel(size)}
							data-chosen={size === choice.size ? '' : undefined}
							className="flex h-9.5 cursor-pointer items-center rounded-md px-2.5 text-[15px] outline-none data-chosen:font-semibold data-highlighted:bg-accent"
						>
							{sizeLabel(size)}
						</AutocompleteItem>
					))}
				</AutocompleteList>
			</AutocompleteContent>
		</Autocomplete>
	);
}
