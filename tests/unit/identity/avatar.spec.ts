import { readdir } from 'node:fs/promises';
import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { AVATARS } from '#core/domain/avatar';

test.group('Avatars', () => {
	test('has a drawing for each avatar', async ({ assert }) => {
		const drawings = await readdir(app.publicPath('avatars'));

		assert.sameMembers(
			drawings,
			AVATARS.map((avatar) => `${avatar}.svg`),
		);
	});
});
