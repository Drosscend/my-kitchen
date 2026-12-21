import { setTimeout } from 'node:timers/promises';
import app from '@adonisjs/core/services/app';
import logger from '@adonisjs/core/services/logger';
import { Cron } from 'croner';
import { DeleteExpiredInvitations } from '#households/actions/delete_expired_invitations';
import { SendExpiryDigests } from '#notifications/actions/send_expiry_digests';

/**
 * Docker kills the container ten seconds after asking it to stop.
 */
const STOP_TIMEOUT_MS = 8000;

let running: Promise<void> | undefined;

async function sendDigests() {
	const sendExpiryDigests = await app.container.make(SendExpiryDigests);
	const { sent, failed } = await sendExpiryDigests.execute();
	logger.info({ sent, failed }, 'expiry digests sent');
}

const expiryDigests = new Cron(
	'0 8 * * *',
	{
		timezone: 'Europe/Paris',
		protect: true,
		name: 'expiry-digests',
		catch: (error) => logger.error({ err: error }, 'expiry digests failed'),
	},
	() => {
		running = sendDigests();

		return running;
	},
);

const expiredInvitations = new Cron(
	'0 4 * * *',
	{
		timezone: 'Europe/Paris',
		name: 'expired-invitations',
		catch: (error) => logger.error({ err: error }, 'expired invitations were not deleted'),
	},
	async () => {
		const deleteExpiredInvitations = await app.container.make(DeleteExpiredInvitations);
		await deleteExpiredInvitations.execute();
	},
);

app.terminating(async () => {
	expiryDigests.stop();
	expiredInvitations.stop();
	await Promise.race([Promise.allSettled([running]), setTimeout(STOP_TIMEOUT_MS, undefined, { ref: false })]);
});
