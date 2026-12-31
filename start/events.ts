import emitter from '@adonisjs/core/services/emitter';
import { CookingStarted } from '#cooking/events/cooking_started';
import { AccountAlert } from '#identity/events/account_alert';
import { AccountCreated } from '#identity/events/account_created';
import { AccountDeleted } from '#identity/events/account_deleted';
import { StockChanged } from '#inventory/events/stock_changed';

emitter.listen(AccountCreated, [() => import('#households/listeners/create_own_household_on_account_created')]);

emitter.listen(AccountDeleted, [() => import('#households/listeners/leave_households_on_account_deleted')]);

emitter.listen(StockChanged, [() => import('#recipes/listeners/update_shopping_needs_on_stock_changed')]);

emitter.listen(AccountAlert, [() => import('#notifications/listeners/notify_account_alert')]);

emitter.listen(CookingStarted, [() => import('#notifications/listeners/push_cooking_started')]);
