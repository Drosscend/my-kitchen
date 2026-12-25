import { type Catalog } from '~/lib/catalog';
import { useTranslate } from '~/lib/translate';

export function useCatalogOptions({ categories, units, states, expiryKinds }: Catalog) {
	const t = useTranslate();

	return {
		categories: categories.map(({ value }) => ({ value, label: t(`catalog.categories.${value}`) })),
		units: units.map((value) => ({ value, label: t(`catalog.units.${value}`, { count: 1 }) })),
		states: states.map((value) => ({ value, label: t(`catalog.states.${value}`) })),
		expiryKinds: expiryKinds.map((value) => ({ value, label: t(`catalog.expiry_kinds.${value}`) })),
	};
}
