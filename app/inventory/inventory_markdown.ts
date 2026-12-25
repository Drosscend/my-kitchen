import { INGREDIENT_STATE_VALUES } from '#inventory/domain/catalog';
import type { IngredientView } from '#inventory/queries/inventory_query';
import type { I18n } from '@adonisjs/i18n';

function expiries(i18n: I18n, item: IngredientView) {
	return item.batches
		.filter((batch) => batch.expiresOn !== null)
		.map((batch) => `, ${i18n.t(`catalog.expiry_kinds.${batch.expiryKind}`)} ${batch.expiresOn} : ${batch.quantity}`)
		.join('');
}

function section(i18n: I18n, items: IngredientView[], title: string) {
	const lines = [`## ${title}`];

	for (const [category, categoryItems] of Map.groupBy(items, (item) => item.category)) {
		lines.push('', `### ${i18n.t(`catalog.categories.${category}`)}`);

		for (const item of categoryItems) {
			const unit = i18n.t(`catalog.units.${item.unit}`, { count: item.quantity });
			const perishableTag = item.isPerishable ? ` (${i18n.t('catalog.perishable')})` : '';
			lines.push(`- ${item.name}: ${item.quantity} ${unit}${perishableTag}${expiries(i18n, item)}`);
		}
	}

	return lines.join('\n');
}

export function formatInventoryMarkdown(i18n: I18n, items: IngredientView[]) {
	const inStock = items.filter((item) => item.quantity > 0);

	const sections = INGREDIENT_STATE_VALUES.map((state) => ({
		state,
		items: inStock.filter((item) => item.state === state),
	}))
		.filter(({ items: stateItems }) => stateItems.length > 0)
		.map(({ state, items: stateItems }) => section(i18n, stateItems, i18n.t(`catalog.states.${state}`)));

	return `# Mon Garde-Manger\n\n${sections.join('\n\n')}`;
}
