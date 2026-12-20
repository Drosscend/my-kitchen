import emitter from '@adonisjs/core/services/emitter';

const PushAccountAlert = () => import('#app/notifications/listeners/push_account_alert');
const PushCookingStarted = () => import('#app/notifications/listeners/push_cooking_started');
const CreateOwnHousehold = () => import('#app/households/listeners/create_own_household');
const DeleteEmptyHouseholds = () => import('#app/households/listeners/delete_empty_households');

emitter.on('account:alert', [PushAccountAlert, 'handle']);

emitter.on('account:created', [CreateOwnHousehold, 'handle']);

emitter.on('account:deleted', [DeleteEmptyHouseholds, 'handle']);

emitter.on('cooking:started', [PushCookingStarted, 'handle']);
