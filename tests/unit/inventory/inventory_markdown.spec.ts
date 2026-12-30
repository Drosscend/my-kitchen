import i18nManager from '@adonisjs/i18n/services/main';
import { test } from '@japa/runner';
import { formatInventoryMarkdown } from '#app/inventory/inventory_markdown';
import type { IngredientView } from '#inventory/queries/inventory_query';

function view(overrides: Partial<IngredientView>): IngredientView {
	return {
		id: 'x',
		name: 'Tomates',
		quantity: 250,
		unit: 'g',
		category: 'vegetables',
		state: 'fresh',
		lowStockThreshold: 0,
		isLowStock: false,
		container: null,
		usualAmount: { quantity: 500, unit: 'g', container: null, size: null },
		isPerishable: true,
		batches: [],
		expiryStatus: 'none',
		isUrgent: false,
		urgency: 0,
		expiresOn: null,
		daysLeft: null,
		defaultExpiryKind: 'use_by',
		updatedAt: new Date('2026-01-01T00:00:00Z'),
		...overrides,
	};
}

test.group('Inventory markdown', () => {
	test('lists in-stock items by state then category with the perishable tag and dated batches', ({ assert }) => {
		const markdown = formatInventoryMarkdown(i18nManager.locale('fr'), [
			view({
				name: 'Tomates cerises',
				batches: [
					{
						id: 'a',
						quantity: 150,
						unit: 'g',
						container: null,
						size: null,
						expiresOn: '2026-03-12',
						expiryKind: 'use_by',
						expiryStatus: 'soon',
						isUrgent: true,
						daysLeft: 2,
					},
					{
						id: 'b',
						quantity: 100,
						unit: 'g',
						container: null,
						size: null,
						expiresOn: null,
						expiryKind: null,
						expiryStatus: 'none',
						isUrgent: false,
						daysLeft: null,
					},
				],
			}),
			view({ name: 'Farine', quantity: 0, category: 'starches' }),
			view({
				name: 'Boulettes',
				quantity: 4,
				unit: 'piece',
				category: 'meat',
				state: 'frozen',
				isPerishable: false,
			}),
		]);

		assert.equal(
			markdown,
			[
				'# Mon Garde-Manger',
				'',
				'## Frais',
				'',
				'### Légumes',
				'- Tomates cerises: 250 g (périssable), DLC 2026-03-12: 150 g',
				'',
				'## Congelé',
				'',
				'### Viandes',
				'- Boulettes: 4 pièces',
			].join('\n'),
		);
	});
});
