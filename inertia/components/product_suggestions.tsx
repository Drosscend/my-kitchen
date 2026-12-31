import { AutocompleteContent, AutocompleteItem, AutocompleteList } from '@ui-sdk/react/autocomplete';
import { type ComponentProps, type ReactNode } from 'react';
import { CategoryMark } from '~/components/category_mark';
import { isCategory } from '~/lib/catalog';

interface ProductSuggestionsProps extends Pick<ComponentProps<typeof AutocompleteContent>, 'anchor'> {
	suggestions: { id: string; name: string; category: string; detail?: ReactNode }[];
}

export function ProductSuggestions({ suggestions, anchor }: ProductSuggestionsProps) {
	return (
		suggestions.length > 0 && (
			<AutocompleteContent
				anchor={anchor}
				sideOffset={6}
				className="max-h-64 w-(--anchor-width) overflow-y-auto rounded-lg bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10"
			>
				<AutocompleteList>
					{suggestions.map(({ id, name, category, detail }) => (
						<AutocompleteItem
							key={id}
							value={id}
							label={name}
							className="flex h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-base outline-none data-highlighted:bg-accent lg:h-10 lg:text-sm"
						>
							{isCategory(category) && <CategoryMark category={category} className="size-7" />}
							<span className="min-w-0 flex-1 truncate font-semibold">{name}</span>
							<span className="flex items-center gap-1.5 text-xs text-muted-foreground">{detail}</span>
						</AutocompleteItem>
					))}
				</AutocompleteList>
			</AutocompleteContent>
		)
	);
}
