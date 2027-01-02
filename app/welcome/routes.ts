import router from '@adonisjs/core/services/router';
import { middleware } from '#start/kernel';

const WelcomeController = () => import('#app/welcome/controllers/welcome_controller');
const FinishWelcomeController = () => import('#app/welcome/controllers/finish_welcome_controller');

/**
 * The page reads its step from the address, so that the back button leads to the one before.
 */
router
	.group(() => {
		router.get('welcome/:step?', [WelcomeController, 'render']).as('welcome.show').use(middleware.household());
		router.post('welcome', [FinishWelcomeController, 'execute']).as('welcome.finish');
	})
	.use([middleware.auth(), middleware.verified()]);
