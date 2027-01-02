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

	test('leave one change after the other', async ({ assert }) => {
		const steps: string[] = [];

		const send = (batchId: string) => async () => {
			steps.push(`${batchId} sent`);
			await new Promise((resolve) => setTimeout(resolve, 100));
			steps.push(`${batchId} saved`);
		};

		pressStock('milk', -1, { send: send('milk'), sendOnExit: () => {} });
		pressStock('rice', -1, { send: send('rice'), sendOnExit: () => {} });
		await new Promise((resolve) => setTimeout(resolve, 2500));

		assert.deepEqual(steps, ['milk sent', 'milk saved', 'rice sent', 'rice saved']);
	}).timeout(4000);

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
