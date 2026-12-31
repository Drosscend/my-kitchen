import { AutocompleteContent, AutocompleteList } from '@ui-sdk/react/autocomplete';
import { type ComponentProps } from 'react';

export function SuggestionList({
	anchor,
	children,
}: Pick<ComponentProps<typeof AutocompleteContent>, 'anchor' | 'children'>) {
	return (
		<AutocompleteContent
			anchor={anchor}
			sideOffset={6}
			className="max-h-64 w-(--anchor-width) overflow-y-auto rounded-lg bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10"
		>
			<AutocompleteList>{children}</AutocompleteList>
		</AutocompleteContent>
	);
}
