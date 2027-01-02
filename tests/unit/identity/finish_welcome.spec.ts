import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { FinishWelcome } from '#identity/actions/finish_welcome';
import { resetState } from '#tests/helpers/state';
import { createNewcomer, storedUser } from '#tests/helpers/users';

test.group('Finish the welcome', (group) => {
	group.each.setup(() => resetState());

	test('keeps the date of the first time, for the actor only', async ({ assert }) => {
		const ada = await createNewcomer('ada@example.com');
		await createNewcomer('bob@example.com');
		const finishWelcome = await app.container.make(FinishWelcome);

		await finishWelcome.execute(ada);
		const first = await storedUser('ada@example.com');
		await finishWelcome.execute(ada);
		const second = await storedUser('ada@example.com');
		const other = await storedUser('bob@example.com');

		assert.instanceOf(first?.welcomed_at, Date);
		assert.deepEqual(second?.welcomed_at, first?.welcomed_at);
		assert.isNull(other?.welcomed_at);
	});
});
