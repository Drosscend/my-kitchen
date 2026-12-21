import { test } from '@japa/runner';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { Ingredient, isLowStock, type IngredientBatchProperties } from '#inventory/domain/ingredient';
import { IngredientIdentifier } from '#inventory/domain/ingredient_identifier';

const CREATED_AT = new Date('2026-01-01T00:00:00Z');

function batch(id: string, quantity: number, on: string | null, createdAt = CREATED_AT): IngredientBatchProperties {
	return { id, quantity, expiry: on ? { on, kind: 'use_by' } : null, createdAt };
}

function makeIngredient(batches: IngredientBatchProperties[]) {
	return Ingredient.create({
		id: IngredientIdentifier.generate(),
		householdId: HouseholdIdentifier.generate(),
		name: 'Yaourts',
		unit: 'piece',
		category: 'dairy',
		state: 'fresh',
		lowStockThreshold: 0,
		lastBatchQuantity: null,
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

	test('remembers the quantity of the last purchase, not of a correction', ({ assert }) => {
		const at = new Date();
		const bought = makeIngredient([]).withBatch({ quantity: 6 }, at);

		assert.equal(bought.lastBatchQuantity, 6);
		assert.equal(bought.adjustedBy(1, at).lastBatchQuantity, 6);
		assert.isNull(makeIngredient([]).adjustedBy(1, at).lastBatchQuantity);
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

		const same = ingredient.withBatch({ quantity: 2, expiresOn: '2026-03-12' }, new Date());
		const other = ingredient.withBatch({ quantity: 2, expiresOn: '2026-03-12', expiryKind: 'best_before' }, new Date());

		assert.deepEqual(quantities(same), [['a', 6]]);
		assert.lengthOf(other.batches, 2);
	});

	test('converts the stock, the threshold and the last purchase to a new unit', ({ assert }) => {
		const at = new Date();
		const flour = makeIngredient([]).with({ unit: 'g', lowStockThreshold: 300 }, at).withBatch({ quantity: 500 }, at);

		const weighed = flour.with({ unit: 'kg' }, at);
		const changed = flour.with({ unit: 'kg', lowStockThreshold: 1 }, at);
		const counted = flour.with({ unit: 'packet' }, at);

		assert.deepEqual([weighed.quantity, weighed.lowStockThreshold, weighed.lastBatchQuantity], [0.5, 0.3, 0.5]);
		assert.deepEqual([changed.quantity, changed.lowStockThreshold], [0.5, 1]);
		assert.deepEqual([counted.quantity, counted.lowStockThreshold, counted.lastBatchQuantity], [500, 300, null]);

		const recounted = flour.with({ unit: 'packet', quantity: 2 }, at);
		assert.deepEqual([recounted.quantity, recounted.lowStockThreshold, recounted.lastBatchQuantity], [2, 1.2, 2]);
		assert.isFalse(recounted.ranOutSince(flour));
	});

	test('keeps every batch when the unit and the quantity change together', ({ assert }) => {
		const at = new Date();

		const flour = makeIngredient([batch('early', 300, '2026-03-12'), batch('late', 200, '2026-03-20')]).with(
			{ unit: 'g', quantity: 500 },
			at,
		);

		assert.deepEqual(quantities(flour.with({ unit: 'kg', quantity: 0.5 }, at)), [
			['early', 0.3],
			['late', 0.2],
		]);
		assert.deepEqual(quantities(flour.with({ unit: 'packet', quantity: 2 }, at)), [
			['early', 1.2],
			['late', 0.8],
		]);
		assert.lengthOf(flour.with({ unit: 'packet', quantity: 0 }, at).batches, 0);
	});

	test('does not run out by changing its unit', ({ assert }) => {
		const at = new Date();
		const low = makeIngredient([batch('a', 200, null)]).with({ unit: 'g', lowStockThreshold: 300 }, at);

		assert.isFalse(low.with({ unit: 'kg' }, at).ranOutSince(low));
		assert.isTrue(low.with({ unit: 'kg', quantity: 0 }, at).ranOutSince(low));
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

		const bought = ingredient.withBatch({ quantity: 4, expiresOn: '2026-03-12' }, new Date('2026-01-10T00:00:00Z'));

		assert.deepEqual(quantities(bought.adjustedBy(1, new Date())), [
			['joined', 7],
			['other', 2],
		]);
	});

	test('gives a new date the default kind of the category', ({ assert }) => {
		const ingredient = makeIngredient([]).withBatch({ quantity: 1, expiresOn: '2026-03-12' }, new Date());

		assert.deepEqual(ingredient.batches[0].expiry, { on: '2026-03-12', kind: 'use_by' });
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
		assert.deepEqual(removed.ok && quantities(removed.value), [['b', 1]]);
		assert.deepEqual(missing, { ok: false, error: { type: 'batch_not_found' } });
	});
});
