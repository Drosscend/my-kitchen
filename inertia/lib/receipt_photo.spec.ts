import { test } from '@japa/runner';
import { emptiestRow } from './receipt_photo.js';

/**
 * One row of three pixels per text: "#" is ink, a space is paper.
 */
function picture(rows: string[]) {
	const pixels = rows.flatMap((row) =>
		row.split('').flatMap((pixel) => Array<number>(4).fill(pixel === '#' ? 0 : 255)),
	);

	return { data: new Uint8ClampedArray(pixels), width: 3, height: rows.length };
}

test.group('Receipt photo', () => {
	test('cuts a long receipt between two lines, not before the row given', ({ assert }) => {
		assert.equal(emptiestRow(picture(['   ', '# #', ' # ', '   ', '# #']), 1), 3);
	});

	test('cuts where the least is printed when no row is empty', ({ assert }) => {
		assert.equal(emptiestRow(picture(['# #', '#  ', '# #']), 0), 1);
	});
});
