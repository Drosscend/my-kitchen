import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { RequestEmailChange } from '#identity/actions/request_email_change';
import { resetState } from '#tests/helpers/state';
import { createUser, TEST_PASSWORD } from '#tests/helpers/users';

test.group('RequestEmailChange', (group) => {
	group.each.setup(async () => {
		await resetState();

		return () => mail.restore();
	});

	test('refuses the current address and a taken one', async ({ assert }) => {
		const mailer = mail.fake();
		const user = await createUser('ada@example.com');
		await createUser('taken@example.com');
		const requestEmailChange = await app.container.make(RequestEmailChange);

		const same = await requestEmailChange.execute(user, {
			email: 'ADA@example.com',
			password: TEST_PASSWORD,
		});

		const taken = await requestEmailChange.execute(user, {
			email: 'taken@example.com',
			password: TEST_PASSWORD,
		});

		assert.deepEqual(same, { ok: false, error: { type: 'same_email' } });
		assert.deepEqual(taken, { ok: false, error: { type: 'email_already_taken' } });
		mailer.mails.assertNoneQueued();
	});
});
