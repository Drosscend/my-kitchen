import { useId } from 'react';
import { Chip } from '~/components/chip';
import { stateIcon } from '~/components/option_icons';
import { Field, FieldTitle } from '~/components/ui/field';
import { ToggleGroup } from '~/components/ui/toggle-group';
import { canExpire, type Catalog } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { useTranslate } from '~/lib/translate';

interface StateFieldProps {
	category: string;
	state: string;
	catalog: Catalog;
	onChange: (state: string) => void;
}

export function StateField({ category, state, catalog, onChange }: StateFieldProps) {
	const t = useTranslate();
	const id = useId();
	const { states } = useCatalogOptions(catalog);

	if (!canExpire(category)) {
		return null;
	}

	return (
		<Field>
			<FieldTitle id={id}>{t('common.state')}</FieldTitle>
			<ToggleGroup
				variant="outline"
				spacing={1}
				aria-labelledby={id}
				value={[state]}
				onValueChange={(pressed) => pressed[0] && onChange(pressed[0])}
				className="flex-wrap"
			>
				{states.map(({ value, label }) => (
					<Chip key={value} value={value} className="px-2.5">
						{stateIcon(value)}
						{label}
					</Chip>
				))}
			</ToggleGroup>
		</Field>
	);
}
