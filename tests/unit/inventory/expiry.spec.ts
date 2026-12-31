import { test } from '@japa/runner';
import { today } from '#core/dates';
import { expiryStatus, validateExpiryDate, warningDaysFor } from '#inventory/domain/expiry';

const TODAY = '2026-03-10';

test.group('Expiry', () => {
	test('reads today in the Paris time zone', ({ assert }) => {
		assert.equal(today('Europe/Paris', new Date('2026-03-10T23:30:00Z')), '2026-03-11');
		assert.equal(today('Europe/Paris', new Date('2026-07-10T21:59:00Z')), '2026-07-10');
	});

	test('accepts calendar dates only', ({ assert }) => {
		assert.isTrue(validateExpiryDate('2028-02-29').ok);
		assert.isFalse(validateExpiryDate('2026-02-29').ok);
		assert.isFalse(validateExpiryDate('2026-13-01').ok);
		assert.isFalse(validateExpiryDate('10/03/2026').ok);
	});

	test('refuses a year out of this century', ({ assert }) => {
		assert.isFalse(validateExpiryDate('0026-12-31').ok);
		assert.isFalse(validateExpiryDate('2206-12-31').ok);
		assert.isTrue(validateExpiryDate('2019-12-31').ok);
		assert.isFalse(validateExpiryDate('9999-12-31').ok);
	});

	test('grades a date against the warning days of the category', ({ assert }) => {
		const dairy = {
			category: 'dairy',
			state: 'fresh',
			today: TODAY,
			warningDays: warningDaysFor('dairy'),
		} as const;

		assert.equal(expiryStatus({ on: '2026-03-09', kind: 'use_by' }, dairy), 'expired');
		assert.equal(expiryStatus({ on: '2026-03-09', kind: 'best_before' }, dairy), 'check');
		assert.equal(expiryStatus({ on: '2026-03-10', kind: 'use_by' }, dairy), 'soon');
		assert.equal(expiryStatus({ on: '2026-03-13', kind: 'use_by' }, dairy), 'soon');
		assert.equal(expiryStatus({ on: '2026-03-14', kind: 'use_by' }, dairy), 'ok');
		assert.equal(expiryStatus(null, dairy), 'none');
	});

	test('keeps tracking the date of a dry product', ({ assert }) => {
		const can = {
			category: 'fish',
			state: 'dry',
			today: TODAY,
			warningDays: warningDaysFor('fish'),
		} as const;

		assert.equal(expiryStatus({ on: '2026-03-09', kind: 'best_before' }, can), 'check');
		assert.equal(expiryStatus({ on: '2026-03-24', kind: 'best_before' }, can), 'soon');
		assert.equal(expiryStatus({ on: '2026-03-25', kind: 'best_before' }, can), 'ok');
		assert.equal(expiryStatus({ on: '2027-03-10', kind: 'best_before' }, can), 'ok');
	});

	test('warns early for a best before date outside perishable fresh products', ({ assert }) => {
		const pasta = {
			category: 'starches',
			state: 'fresh',
			today: TODAY,
			warningDays: warningDaysFor('starches'),
		} as const;

		const cumin = {
			category: 'condiments',
			state: 'dry',
			today: TODAY,
			warningDays: warningDaysFor('condiments'),
		} as const;

		assert.equal(expiryStatus({ on: '2026-03-24', kind: 'best_before' }, pasta), 'soon');
		assert.equal(expiryStatus({ on: '2026-03-25', kind: 'best_before' }, pasta), 'ok');
		assert.equal(expiryStatus({ on: '2026-04-09', kind: 'best_before' }, cumin), 'soon');
		assert.equal(expiryStatus({ on: '2026-04-10', kind: 'best_before' }, cumin), 'ok');
	});

	test('warns late for a use by date whatever the category', ({ assert }) => {
		const pastry = {
			category: 'starches',
			state: 'fresh',
			today: TODAY,
			warningDays: warningDaysFor('starches'),
		} as const;

		const hummus = {
			category: 'other',
			state: 'fresh',
			today: TODAY,
			warningDays: warningDaysFor('other'),
		} as const;

		assert.equal(expiryStatus({ on: '2026-03-12', kind: 'use_by' }, pastry), 'soon');
		assert.equal(expiryStatus({ on: '2026-03-13', kind: 'use_by' }, pastry), 'ok');
		assert.equal(expiryStatus({ on: '2026-03-13', kind: 'use_by' }, hummus), 'soon');
		assert.equal(expiryStatus({ on: '2026-03-14', kind: 'use_by' }, hummus), 'ok');
	});

	test('warns late for a perishable fresh product whatever its kind', ({ assert }) => {
		const butter = {
			category: 'dairy',
			state: 'fresh',
			today: TODAY,
			warningDays: warningDaysFor('dairy'),
		} as const;

		assert.equal(expiryStatus({ on: '2026-03-13', kind: 'best_before' }, butter), 'soon');
		assert.equal(expiryStatus({ on: '2026-03-14', kind: 'best_before' }, butter), 'ok');
	});

	test('suspends expiry while frozen', ({ assert }) => {
		assert.equal(
			expiryStatus(
				{ on: '2026-03-01', kind: 'use_by' },
				{ category: 'meat', state: 'frozen', today: TODAY, warningDays: warningDaysFor('meat') },
			),
			'none',
		);
	});

	test('grades a date against the warning days the user set', ({ assert }) => {
		const dairy = {
			category: 'dairy',
			state: 'fresh',
			today: TODAY,
			warningDays: warningDaysFor('dairy', { perishable: 7, shelfStable: null }),
		} as const;

		assert.deepEqual(dairy.warningDays, { perishable: 7, shelfStable: 14 });
		assert.equal(expiryStatus({ on: '2026-03-17', kind: 'use_by' }, dairy), 'soon');
		assert.equal(expiryStatus({ on: '2026-03-18', kind: 'use_by' }, dairy), 'ok');
	});
});
