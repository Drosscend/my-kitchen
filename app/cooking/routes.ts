import router from '@adonisjs/core/services/router';
import { SESSION_CODE_PATTERN } from '#cooking/domain/cooking_session';
import { HOUSEHOLD_ID_PATTERN } from '#households/domain/household_identifier';
import { middleware } from '#start/kernel';
import { demoThrottle, joinThrottle, sessionGuessThrottle } from '#start/limiter';

const StartCookingSessionController = () => import('#app/cooking/controllers/start_cooking_session_controller');
const JoinCookingSessionController = () => import('#app/cooking/controllers/join_cooking_session_controller');
const CookingDemoController = () => import('#app/cooking/controllers/cooking_demo_controller');
const CookingSessionController = () => import('#app/cooking/controllers/cooking_session_controller');
const TakeOutCookedRecipeController = () => import('#app/cooking/controllers/take_out_cooked_recipe_controller');
const CookingSessionStateController = () => import('#app/cooking/controllers/cooking_session_state_controller');

const UpdateCookingSessionStateController = () =>
	import('#app/cooking/controllers/update_cooking_session_state_controller');

router
	.group(() => {
		router.post('recipes/:id/cook', [StartCookingSessionController, 'execute']).as('cooking.start');
	})
	.prefix('households/:household')
	.where('household', HOUSEHOLD_ID_PATTERN)
	.use([middleware.auth(), middleware.verified(), middleware.household()]);

/**
 * The phone scanning the QR code has no account.
 */
router.get('cook/join', [JoinCookingSessionController, 'render']).as('cooking.join');

router.get('cook/demo', [CookingDemoController, 'render']).as('cooking.demo');

router.post('cook/demo', [CookingDemoController, 'execute']).as('cooking.demo.store').use(demoThrottle);

router.post('cook/join', [JoinCookingSessionController, 'execute']).as('cooking.join.store').use(joinThrottle);

router
	.group(() => {
		router.get('cook/:code', [CookingSessionController, 'render']).as('cooking.show');
		router.get('cook/:code/state', [CookingSessionStateController, 'execute']).as('cooking.state');
		router.patch('cook/:code/state', [UpdateCookingSessionStateController, 'execute']).as('cooking.state.update');

		router
			.post('cook/:code/take-out', [TakeOutCookedRecipeController, 'execute'])
			.as('cooking.take_out')
			.use([middleware.auth(), middleware.verified()]);
	})
	.where('code', SESSION_CODE_PATTERN)
	.use(sessionGuessThrottle);
