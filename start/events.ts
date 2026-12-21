import emitter from '@adonisjs/core/services/emitter';
import { AccountCreated } from '#identity/events/account_created';
import { AccountDeleted } from '#identity/events/account_deleted';

const PushAccountAlert = () => import('#app/notifications/listeners/push_account_alert');
const PushCookingStarted = () => import('#app/notifications/listeners/push_cooking_started');

emitter.listen(AccountCreated, [() => import('#households/listeners/create_own_household_on_account_created')]);

emitter.listen(AccountDeleted, [() => import('#households/listeners/leave_households_on_account_deleted')]);

emitter.on('account:alert', [PushAccountAlert, 'handle']);

emitter.on('cooking:started', [PushCookingStarted, 'handle']);
