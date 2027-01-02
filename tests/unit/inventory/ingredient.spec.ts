import { test } from '@japa/runner';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import {
	batchAmount,
	NO_PACK,
	usualAmount,
	Ingredient,
	isLowStock,
	type IngredientBatchProperties,
} from '#inventory/domain/ingredient';
import { IngredientIdentifier } from '#inventory/domain/ingredient_identifier';
import { valueOf } from '#tests/helpers/results';
import type { IngredientUnit } from '#inventory/domain/catalog';

const CREATED_AT = new Date('2026-01-01T00:00:00Z');

function batch(id: string, quantity: number, on: string | null, createdAt = CREATED_AT): IngredientBatchProperties {
	return { id, quantity, ...NO_PACK, expiry: on ? { on, kind: 'use_by' } : null, createdAt };
}

function packets(id: string, quantity: number): IngredientBatchProperties {
	return { ...batch(id, quantity, id === 'a' ? '2026-03-12' : '2026-03-20'), container: 'packet' };
}

function makeIngredient(batches: IngredientBatchProperties[], unit: IngredientUnit = 'piece') {
	return Ingredient.create({
		id: IngredientIdentifier.generate(),
		householdId: HouseholdIdentifier.generate(),
		name: 'Yaourts',
		unit,
		category: 'dairy',
		state: 'fresh',
		lowStockThreshold: 0,
		lastPack: NO_PACK,
		batches,
		createdAt: CREATED_AT,
		updatedAt: CREATED_AT,
	});
}

function quantities(ingredient: Ingredient) {
	return ingredient.batches.map((item) => [item.id, item.quantity]);
}

test.group('Ingredient', () => {
	test('never adjusts below zero and stamps the change', ({ assert }) => {
		const at = new Date('2026-02-01T00:00:00Z');

		const consumed = makeIngredient([batch('a', 100, null)]).adjustedBy(-250, at);
		const restocked = makeIngredient([batch('a', 100, null)]).adjustedBy(50, at);

		assert.equal(consumed.quantity, 0);
		assert.lengthOf(consumed.batches, 0);
		assert.equal(restocked.quantity, 150);
		assert.equal(restocked.updatedAt, at);
	});

	test('runs out when it reaches zero or crosses its threshold downwards', ({ assert }) => {
		const at = new Date();
		const plenty = makeIngredient([batch('a', 10, null)]).with({ lowStockThreshold: 4 }, at);
		const low = plenty.adjustedBy(-7, at);
		const empty = low.adjustedBy(-3, at);

		assert.isFalse(plenty.adjustedBy(-5, at).ranOutSince(plenty));
		assert.isTrue(low.ranOutSince(plenty));
		assert.isFalse(low.adjustedBy(-1, at).ranOutSince(low));
		assert.isTrue(empty.ranOutSince(low));
		assert.isFalse(low.adjustedBy(1, at).ranOutSince(low));
		assert.isFalse(empty.ranOutSince(empty));
	});

	test('starts from one of what was bought last, not from a correction', ({ assert }) => {
		const at = new Date();
		const jars = { quantity: 840, unit: 'g', container: 'jar', size: 420 } as const;
		const bought = valueOf(makeIngredient([]).withBatch(jars, at));
		const emptied = bought.adjustedBy(-840, at);

		assert.deepEqual(usualAmount(emptied.unit, emptied.lastPack), { ...jars, quantity: 420 });
		assert.deepEqual(makeIngredient([]).adjustedBy(1, at).lastPack, NO_PACK);
	});

	test('buys next in the pack of the latest batch left, or of the last one once nothing is', ({ assert }) => {
		const at = (day: number) => new Date(Date.UTC(2026, 1, day));
		const box = (size: number) => ({ quantity: size, unit: 'g', container: 'box', size }) as const;
		const large = valueOf(makeIngredient([]).withBatch({ quantity: 1, unit: 'piece', container: 'box' }, at(1)));
		const sized = valueOf(large.withBatchChanges(large.batches[0].id, box(560), at(2)));
		const both = valueOf(sized.withBatch(box(400), at(3)));
		const small = both.batches.find(({ size }) => size === 400)?.id ?? '';
		const corrected = valueOf(both.withBatchChanges(small, box(460), at(4)));
		const left = valueOf(both.withoutBatch(small, at(4))).ingredient;
		const empty = left.adjustedBy(-560, at(5));

		assert.deepEqual(
			[large, sized, both, corrected, left, empty].map(({ lastPack }) => lastPack.size),
			[null, 560, 400, 460, 560, 560],
		);
		assert.deepEqual(empty.lastPack, { container: 'box', size: 560, sizeUnit: 'g' });
	});

	test('consumes the batches that expire first, undated ones last', ({ assert }) => {
		const ingredient = makeIngredient([
			batch('undated', 4, null),
			batch('late', 4, '2026-03-20'),
			batch('early', 4, '2026-03-12'),
		]);

		const consumed = ingredient.adjustedBy(-6, new Date());

		assert.deepEqual(quantities(consumed), [
			['late', 2],
			['undated', 4],
		]);
	});

	test('adds to the latest batch, or starts an undated one', ({ assert }) => {
		const ingredient = makeIngredient([
			batch('old', 2, '2026-03-12', new Date('2026-01-01T00:00:00Z')),
			batch('new', 2, '2026-03-20', new Date('2026-01-05T00:00:00Z')),
		]);

		const restocked = ingredient.with({ quantity: 7 }, new Date());
		const started = makeIngredient([]).adjustedBy(3, new Date());

		assert.deepEqual(quantities(restocked), [
			['old', 2],
			['new', 5],
		]);
		assert.deepEqual(
			started.batches.map((item) => [item.quantity, item.expiry]),
			[[3, null]],
		);
	});

	test('joins a new batch to the one with the same expiry', ({ assert }) => {
		const ingredient = makeIngredient([batch('a', 4, '2026-03-12')]);

		const same = valueOf(ingredient.withBatch({ unit: 'piece', quantity: 2, expiresOn: '2026-03-12' }, new Date()));

		const other = valueOf(
			ingredient.withBatch(
				{ unit: 'piece', quantity: 2, expiresOn: '2026-03-12', expiryKind: 'best_before' },
				new Date(),
			),
		);

		assert.deepEqual(quantities(same), [['a', 6]]);
		assert.lengthOf(other.batches, 2);
	});

	test('moves from pieces to grams once every batch says its size, threshold included', ({ assert }) => {
		const at = new Date();
		const rice = makeIngredient([packets('a', 2), packets('b', 1)]).with({ lowStockThreshold: 1 }, at);
		const kilo = { quantity: 2000, unit: 'g', container: 'packet', size: 1000 } as const;

		const half = valueOf(rice.withBatchChanges('a', kilo, at));
		const whole = valueOf(half.withBatchChanges('b', { ...kilo, quantity: 500, size: 500 }, at));
		const back = valueOf(whole.withBatch({ quantity: 1, unit: 'piece', container: 'packet' }, at));

		assert.deepEqual([half.unit, half.quantity], ['piece', 3]);
		assert.deepEqual(batchAmount(half.batches[0], half.unit), kilo);
		assert.deepEqual([whole.unit, whole.quantity, whole.lowStockThreshold], ['g', 2500, 500]);
		assert.isFalse(whole.ranOutSince(rice));
		assert.deepEqual([back.unit, back.quantity], ['piece', 4]);
	});

	test('refuses to count pieces with a loose weight, but lets an empty shelf change unit', ({ assert }) => {
		const at = new Date();
		const loose = { quantity: 500, unit: 'g' } as const;

		const mixed = makeIngredient([batch('a', 3, null)]).withBatch(loose, at);
		const started = valueOf(makeIngredient([]).with({ lowStockThreshold: 2 }, at).withBatch(loose, at));

		assert.deepEqual(mixed, { ok: false, error: { type: 'incompatible_unit' } });
		assert.deepEqual([started.unit, started.quantity, started.lowStockThreshold], ['g', 500, 0]);
	});

	test('keeps two sizes of the same day apart, and joins the same ones', ({ assert }) => {
		const at = new Date();
		const jar = { quantity: 420, unit: 'g', container: 'jar', size: 420 } as const;
		const one = valueOf(makeIngredient([]).withBatch(jar, at));
		const two = valueOf(one.withBatch(jar, at));
		const mixed = valueOf(two.withBatch({ ...jar, quantity: 1000, size: 1000 }, at));

		assert.lengthOf(two.batches, 1);
		assert.deepEqual([mixed.quantity, mixed.batches.length, mixed.lastPack.size], [1840, 2, 1000]);
	});

	test('keeps the numbers of a unit nothing converts, or shares out a new count', ({ assert }) => {
		const at = new Date();
		const flour = makeIngredient([batch('early', 300, '2026-03-12'), batch('late', 200, '2026-03-20')]);
		const watched = flour.with({ unit: 'g', lowStockThreshold: 300 }, at);

		const kept = watched.with({ unit: 'piece' }, at);
		const recounted = watched.with({ unit: 'piece', quantity: 2 }, at);

		assert.deepEqual([kept.quantity, kept.lowStockThreshold], [500, 300]);
		assert.deepEqual(quantities(recounted), [
			['early', 1.2],
			['late', 0.8],
		]);
		assert.equal(recounted.lowStockThreshold, 1.2);
		assert.isFalse(recounted.ranOutSince(watched));
		assert.lengthOf(watched.with({ unit: 'piece', quantity: 0 }, at).batches, 0);
	});

	test('counts tenths without a remainder', ({ assert }) => {
		const at = new Date();
		const flour = makeIngredient([batch('a', 0.7, null)]).with({ lowStockThreshold: 0.3 }, at);

		const consumed = flour.adjustedBy(-0.4, at);
		const emptied = [1, 2, 3].reduce((left) => left.adjustedBy(-1 / 3, at), makeIngredient([batch('a', 1, null)]));

		assert.equal(consumed.quantity, 0.3);
		assert.isFalse(consumed.ranOutSince(flour));
		assert.lengthOf(emptied.batches, 0);
		assert.isFalse(isLowStock(0.7 - 0.4, 0.3));
	});

	test('adds to the batch a purchase just joined', ({ assert }) => {
		const ingredient = makeIngredient([
			batch('joined', 2, '2026-03-12', new Date('2026-01-01T00:00:00Z')),
			batch('other', 2, '2026-03-20', new Date('2026-01-05T00:00:00Z')),
		]);

		const bought = valueOf(
			ingredient.withBatch({ unit: 'piece', quantity: 4, expiresOn: '2026-03-12' }, new Date('2026-01-10T00:00:00Z')),
		);

		assert.deepEqual(quantities(bought.adjustedBy(1, new Date())), [
			['joined', 7],
			['other', 2],
		]);
	});

	test('adjusts one batch in its own unit, without touching the others or its date', ({ assert }) => {
		const tins = { container: 'box', size: 400, sizeUnit: 'g' } as const;

		const spinach = makeIngredient(
			[
				{ ...batch('old', 800, '2022-12-01'), ...tins },
				{ ...batch('new', 800, '2027-01-01'), ...tins },
			],
			'g',
		);

		const flour = makeIngredient([{ ...batch('a', 3, null), container: 'packet', size: 1000, sizeUnit: 'g' }]);

		const opened = valueOf(spinach.withBatchAdjusted('new', -400, new Date()));
		const restocked = valueOf(spinach.withBatchAdjusted('old', 400, new Date()));
		const emptied = valueOf(spinach.withBatchAdjusted('old', -1000, new Date()));
		const weighed = valueOf(flour.withBatchAdjusted('a', -1000, new Date()));

		assert.deepEqual(quantities(opened.ingredient), [
			['old', 800],
			['new', 400],
		]);
		assert.deepEqual(opened.taken, {
			quantity: 400,
			unit: 'g',
			container: 'box',
			size: 400,
			expiry: { on: '2027-01-01', kind: 'use_by' },
		});
		assert.deepEqual(quantities(restocked.ingredient)[0], ['old', 1200]);
		assert.equal(restocked.taken.quantity, 0);
		assert.deepEqual(quantities(emptied.ingredient), [['new', 800]]);
		assert.equal(emptied.taken.quantity, 800);
		assert.equal(weighed.taken.quantity, 1000);
		assert.deepEqual(spinach.withBatchAdjusted('nope', -1, new Date()), {
			ok: false,
			error: { type: 'batch_not_found' },
		});
	});

	test('gives a new date the default kind of the category', ({ assert }) => {
		const ingredient = valueOf(
			makeIngredient([]).withBatch({ unit: 'piece', quantity: 1, expiresOn: '2026-03-12' }, new Date()),
		);

		assert.deepEqual(ingredient.batches[0].expiry, { on: '2026-03-12', kind: 'use_by' });
	});

	test('keeps a household product dry, and gives it no new date', ({ assert }) => {
		const filed = makeIngredient([batch('a', 4, '2026-03-12')]).with({ category: 'household' }, new Date());
		const thawed = filed.with({ state: 'fresh' }, new Date());
		const refiled = filed.with({ category: 'dairy' }, new Date());
		const frozen = filed.with({ category: 'meat', state: 'frozen' }, new Date());
		const restocked = valueOf(filed.withBatch({ unit: 'piece', quantity: 1, expiresOn: '2026-04-01' }, new Date()));

		assert.equal(filed.state, 'dry');
		assert.equal(thawed.state, 'dry');
		assert.equal(refiled.state, 'fresh');
		assert.equal(frozen.state, 'frozen');
		assert.deepEqual(
			restocked.batches.map(({ quantity, expiry }) => [quantity, expiry]),
			[
				[4, { on: '2026-03-12', kind: 'use_by' }],
				[1, null],
			],
		);
	});

	test('changes, clears or removes one batch', ({ assert }) => {
		const ingredient = makeIngredient([batch('a', 4, '2026-03-12'), batch('b', 1, null)]);

		const changed = ingredient.withBatchChanges('a', { expiryKind: 'best_before' }, new Date());
		const cleared = ingredient.withBatchChanges('a', { expiresOn: null, quantity: 2 }, new Date());
		const dated = ingredient.withBatchChanges('b', { expiresOn: '2026-04-01' }, new Date());
		const removed = ingredient.withoutBatch('a', new Date());
		const missing = ingredient.withoutBatch('nope', new Date());

		assert.deepEqual(changed.ok && changed.value.batches[0].expiry, {
			on: '2026-03-12',
			kind: 'best_before',
		});
		assert.deepEqual(cleared.ok && cleared.value.batches.map((item) => [item.id, item.quantity, item.expiry]), [
			['a', 2, null],
			['b', 1, null],
		]);
		assert.deepEqual(dated.ok && dated.value.batches[1].expiry, {
			on: '2026-04-01',
			kind: 'use_by',
		});
		assert.deepEqual(removed.ok && quantities(removed.value.ingredient), [['b', 1]]);
		assert.deepEqual(missing, { ok: false, error: { type: 'batch_not_found' } });
	});
});
