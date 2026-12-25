import DeleteExpiredInvitationsJob from '#app/households/jobs/delete_expired_invitations_job';
import SendExpiryDigestsJob from '#app/notifications/jobs/send_expiry_digests_job';
import { kitchenTimeZone } from '#core/dates';

await SendExpiryDigestsJob.schedule({}).id('send-expiry-digests').cron('0 8 * * *').timezone(kitchenTimeZone);

await DeleteExpiredInvitationsJob.schedule({})
	.id('delete-expired-invitations')
	.cron('0 4 * * *')
	.timezone(kitchenTimeZone);
