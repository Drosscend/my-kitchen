import router from '@adonisjs/core/services/router';
import { middleware } from '#start/kernel';

const WelcomeController = () => import('#app/welcome/controllers/welcome_controller');
const FinishWelcomeController = () => import('#app/welcome/controllers/finish_welcome_controller');

router
	.group(() => {
		router.get('welcome', [WelcomeController, 'render']).as('welcome.show').use(middleware.household());
		router.post('welcome', [FinishWelcomeController, 'execute']).as('welcome.finish');
	})
	.use([middleware.auth(), middleware.verified()]);
