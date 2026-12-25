import '@japa/assert';
import { test } from '@japa/runner';
import { DateTime } from 'luxon';
import { formatSince, resolveStep } from './recipe_format.js';

test.group('Recipe age', () => {
	test('says {expected}')
		.with([
			{ date: new Date(2026, 11, 12, 8), expected: 'aujourd’hui' },
			{ date: new Date(2026, 11, 11, 22), expected: 'hier' },
			{ date: new Date(2026, 11, 10, 22), expected: 'avant-hier' },
			{ date: new Date(2026, 11, 6, 22), expected: 'il y a 6 jours' },
			{ date: new Date(2026, 11, 2), expected: 'la semaine dernière' },
			{ date: new Date(2026, 10, 20), expected: 'il y a 3 semaines' },
			{ date: new Date(2026, 8, 3), expected: 'il y a 3 mois' },
			{ date: new Date(2025, 11, 17), expected: 'il y a 12 mois' },
			{ date: new Date(2024, 5, 1), expected: 'il y a 2 ans' },
		])
		.run(({ assert }, { date, expected }) => {
			assert.equal(formatSince(date.toISOString(), 'fr', DateTime.local(2026, 12, 12, 9)), expected);
		});

	test('starts weeks on Monday', ({ assert }) => {
		const sunday = DateTime.local(2026, 12, 13, 9);

		assert.equal(formatSince(new Date(2026, 11, 5).toISOString(), 'fr', sunday), 'la semaine dernière');
		assert.equal(formatSince(new Date(2026, 10, 30).toISOString(), 'fr', sunday), 'la semaine dernière');
		assert.equal(formatSince(new Date(2026, 10, 29).toISOString(), 'fr', sunday), 'il y a 2 semaines');
	});
});

test.group('Step text', () => {
	test('shows its timer where it is mentioned, and nothing once it has none', ({ assert }) => {
		const step = { ref: 'rest', title: null, content: 'Laisser lever {timer}.', timerSeconds: 600 };

		assert.equal(resolveStep(step, new Map(), 'fr'), 'Laisser lever 10min.');
		assert.equal(resolveStep({ ...step, timerSeconds: null }, new Map(), 'fr'), 'Laisser lever.');
	});
});
