import '@japa/assert';
import { test } from '@japa/runner';
import { pressStock, sendPresses } from './stock_presses.js';

test.group('Stock presses', () => {
	test('leave as one change, and not at all once they cancel out', async ({ assert }) => {
		const sent: [string, number][] = [];

		const press = (batchId: string, delta: number) =>
			pressStock(batchId, delta, { send: async (sum) => void sent.push([batchId, sum]), sendOnExit: () => {} });

		press('milk', -1);
		press('milk', -1);
		press('flour', -0.7);
		press('flour', 0.7);
		press('rice', 100);
		await sendPresses();
		await sendPresses();

		assert.deepEqual(sent, [
			['milk', -2],
			['rice', 100],
		]);
	});

	test('wait for the last one', async ({ assert }) => {
		const sent: number[] = [];
		const press = () => pressStock('milk', -1, { send: async (sum) => void sent.push(sum), sendOnExit: () => {} });

		press();
		await new Promise((resolve) => setTimeout(resolve, 1500));
		press();
		await new Promise((resolve) => setTimeout(resolve, 1500));
		const early = [...sent];
		await new Promise((resolve) => setTimeout(resolve, 800));

		assert.deepEqual(early, []);
		assert.deepEqual(sent, [-2]);
	}).timeout(6000);
});
