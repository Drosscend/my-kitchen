import { test } from '@japa/runner';
import { staggerDelay } from './motion.js';

test.group('Motion', () => {
	test('starts the last of {$self} rows within half a second')
		.with([1, 8, 100])
		.run(({ assert }, count) => {
			assert.isBelow(staggerDelay(count - 1, count), 0.5);
		});
});
