import DeleteExpiredInvitationsJob from '#app/households/jobs/delete_expired_invitations_job';
import DeleteUnusedSessionsJob from '#app/identity/jobs/delete_unused_sessions_job';
import DeleteOldNotificationsJob from '#app/notifications/jobs/delete_old_notifications_job';
import SendAnnouncementsJob from '#app/notifications/jobs/send_announcements_job';
import SendExpiryDigestsJob from '#app/notifications/jobs/send_expiry_digests_job';
import { defaultTimeZone } from '#core/domain/time_zone';

await SendExpiryDigestsJob.schedule({}).id('send-expiry-digests').cron('0 * * * *');

await SendAnnouncementsJob.schedule({}).id('send-announcements').cron('* * * * *');

await DeleteExpiredInvitationsJob.schedule({})
	.id('delete-expired-invitations')
	.cron('0 4 * * *')
	.timezone(defaultTimeZone);

await DeleteOldNotificationsJob.schedule({}).id('delete-old-notifications').cron('0 4 * * *').timezone(defaultTimeZone);

await DeleteUnusedSessionsJob.schedule({}).id('delete-unused-sessions').cron('0 4 * * *').timezone(defaultTimeZone);
