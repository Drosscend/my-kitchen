import { test } from '@japa/runner';
import { groupKey } from '#inventory/domain/shop';

test.group('Shop', () => {
	test('puts together {0}')
		.with([
			['Carrefour', 'Carrefour Market', 'Carrefour City', 'Carrefour Bairro'],
			['E.Leclerc', 'Leclerc Drive', 'E. LECLERC EXPRESS'],
			['Super U', 'Hyper U', 'U Express', 'Marché U'],
			['Intermarché', 'Intermarché Contact', 'Intermarché Hyper'],
			['Casino', 'Géant Casino', 'Petit Casino'],
			['Tesco', 'Tesco Express', 'Tesco Extra'],
			['REWE', 'REWE City', 'REWE Center'],
			['Pão de Açúcar', 'Minuto Pão de Açúcar'],
			['Coop', 'Ipercoop', 'Coop Supermercato'],
			['Stokrotka', 'Stokrotka Express', 'Stokrotka Supermarket'],
			['Albert Heijn', 'AH', 'AH to go'],
		])
		.run(({ assert }, names) => {
			assert.lengthOf(new Set(names.map(groupKey)), 1);
		});

	test('keeps other groups apart, even those named after a format', ({ assert }) => {
		const names = [
			'Aldi Nord',
			'Aldi Süd',
			'Simply Market',
			'Super Market',
			'Delikatesy Centrum',
			'Extra',
			'Super U',
			'Super Casino',
			'Lidl',
			'Carrefour',
			'Biocoop',
			'Coop',
		];

		assert.lengthOf(new Set(names.map(groupKey)), names.length);
	});
});
