import { test } from '@japa/runner';
import { sessionCodeOf } from './session_code_photo.js';

test.group('Code of a session in a QR code', () => {
	test('reads the address of a session, wherever it was shared', ({ assert }) => {
		assert.equal(sessionCodeOf('https://my-kitchen.kevin-dev.com/cook/012345'), '012345');
		assert.equal(sessionCodeOf('http://192.168.1.20:3333/cook/110483'), '110483');
	});

	test('refuses any other QR code', ({ assert }) => {
		assert.isNull(sessionCodeOf('https://my-kitchen.kevin-dev.com/invitations/110483'));
		assert.isNull(sessionCodeOf('https://my-kitchen.kevin-dev.com/cook/1104839'));
		assert.isNull(sessionCodeOf('110483'));
	});
});
