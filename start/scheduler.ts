import DeleteExpiredInvitationsJob from '#app/households/jobs/delete_expired_invitations_job';
import SendExpiryDigestsJob from '#app/notifications/jobs/send_expiry_digests_job';
import { defaultTimeZone } from '#core/domain/time_zone';

await SendExpiryDigestsJob.schedule({}).id('send-expiry-digests').cron('0 * * * *');

await DeleteExpiredInvitationsJob.schedule({})
	.id('delete-expired-invitations')
	.cron('0 4 * * *')
	.timezone(defaultTimeZone);
