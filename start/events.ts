import emitter from '@adonisjs/core/services/emitter';
import { CookingStarted } from '#cooking/events/cooking_started';
import { InvitationSent } from '#households/events/invitation_sent';
import { MemberJoined } from '#households/events/member_joined';
import { MemberLeft } from '#households/events/member_left';
import { AccountAlert } from '#identity/events/account_alert';
import { AccountCreated } from '#identity/events/account_created';
import { AccountDeleted } from '#identity/events/account_deleted';
import { UserRenamed } from '#identity/events/user_renamed';
import { StockChanged } from '#inventory/events/stock_changed';

emitter.listen(AccountCreated, [() => import('#households/listeners/create_own_household_on_account_created')]);

emitter.listen(AccountDeleted, [() => import('#households/listeners/leave_households_on_account_deleted')]);

emitter.listen(UserRenamed, [() => import('#households/listeners/rename_own_household_on_user_renamed')]);

emitter.listen(StockChanged, [() => import('#recipes/listeners/update_shopping_needs_on_stock_changed')]);

emitter.listen(AccountAlert, [() => import('#notifications/listeners/notify_account_alert')]);

emitter.listen(InvitationSent, [() => import('#notifications/listeners/notify_invitation_sent')]);

emitter.listen(MemberJoined, [() => import('#notifications/listeners/notify_member_joined')]);

emitter.listen(MemberLeft, [() => import('#notifications/listeners/notify_member_left')]);

emitter.listen(CookingStarted, [() => import('#notifications/listeners/notify_cooking_started')]);
