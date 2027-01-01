import router from '@adonisjs/core/services/router';
import { SECTION_PATTERN } from '#app/households/sections';
import { HOUSEHOLD_ID_PATTERN } from '#households/domain/household_identifier';
import { middleware } from '#start/kernel';
import { invitationThrottle } from '#start/limiter';

const OpenSectionController = () => import('#app/households/controllers/open_section_controller');
const HouseholdController = () => import('#app/households/controllers/household_controller');
const HouseholdMembersController = () => import('#app/households/controllers/household_members_controller');
const HouseholdDatesController = () => import('#app/households/controllers/household_dates_controller');
const HouseholdPricesController = () => import('#app/households/controllers/household_prices_controller');
const HouseholdNotificationsController = () => import('#app/households/controllers/household_notifications_controller');
const RenameHouseholdController = () => import('#app/households/controllers/rename_household_controller');
const InviteByEmailController = () => import('#app/households/controllers/invite_by_email_controller');
const CreateInvitationLinkController = () => import('#app/households/controllers/create_invitation_link_controller');
const CancelInvitationController = () => import('#app/households/controllers/cancel_invitation_controller');
const RemoveMemberController = () => import('#app/households/controllers/remove_member_controller');
const LeaveHouseholdController = () => import('#app/households/controllers/leave_household_controller');
const InvitationController = () => import('#app/households/controllers/invitation_controller');
const JoinHouseholdController = () => import('#app/households/controllers/join_household_controller');
const DeclineInvitationController = () => import('#app/households/controllers/decline_invitation_controller');

/**
 * The installed app starts on these short addresses, and links that know no household point there.
 */
router
	.get(':section', [OpenSectionController, 'execute'])
	.where('section', SECTION_PATTERN)
	.as('households.section')
	.use([middleware.auth(), middleware.verified(), middleware.household()]);

router
	.group(() => {
		router.get('/', [HouseholdController, 'render']).as('households.show');
		router.get('members', [HouseholdMembersController, 'render']).as('households.members.show');
		router.get('dates', [HouseholdDatesController, 'render']).as('households.dates.show');
		router.get('prices', [HouseholdPricesController, 'render']).as('households.prices.show');
		router.get('notifications', [HouseholdNotificationsController, 'render']).as('households.notifications.show');
		router.put('/', [RenameHouseholdController, 'execute']).as('households.update');
		router
			.post('invitations', [InviteByEmailController, 'execute'])
			.as('households.invitations.store')
			.use(invitationThrottle);
		router
			.post('invitation-links', [CreateInvitationLinkController, 'execute'])
			.as('households.invitation_links.store');
		router.delete('invitations/:id', [CancelInvitationController, 'execute']).as('households.invitations.destroy');
		router.delete('members/:id', [RemoveMemberController, 'execute']).as('households.members.destroy');
		router.delete('membership', [LeaveHouseholdController, 'execute']).as('households.membership.destroy');
	})
	.prefix('households/:household')
	.where('household', HOUSEHOLD_ID_PATTERN)
	.use([middleware.auth(), middleware.verified(), middleware.household()]);

/**
 * An invitation link opens to anyone; joining needs a confirmed address.
 */
router.get('invitations/:token', [InvitationController, 'render']).as('invitations.show');

router
	.post('invitations/:token', [JoinHouseholdController, 'execute'])
	.as('invitations.accept')
	.use([middleware.auth(), middleware.verified()]);

router
	.group(() => {
		router.post('account/invitations/:id', [JoinHouseholdController, 'execute']).as('account.invitations.accept');
		router
			.delete('account/invitations/:id', [DeclineInvitationController, 'execute'])
			.as('account.invitations.destroy');
	})
	.use([middleware.auth(), middleware.verified()]);
