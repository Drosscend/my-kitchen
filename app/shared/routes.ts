import router from '@adonisjs/core/services/router';
import { defaultLocale, locales } from '#core/domain/locale';
import { middleware } from '#start/kernel';

const HomeController = () => import('#app/shared/controllers/home_controller');
const HealthChecksController = () => import('#app/shared/controllers/health_checks_controller');
const LivenessController = () => import('#app/shared/controllers/liveness_controller');
const LegalController = () => import('#app/shared/controllers/legal_controller');
const RobotsController = () => import('#app/shared/controllers/robots_controller');
const SitemapController = () => import('#app/shared/controllers/sitemap_controller');
const RecipeAppController = () => import('#app/shared/controllers/recipe_app_controller');
const ExpiryDatesController = () => import('#app/shared/controllers/expiry_dates_controller');
const ShoppingListController = () => import('#app/shared/controllers/shopping_list_controller');
const PriceTrackerController = () => import('#app/shared/controllers/price_tracker_controller');
const HouseholdSharingController = () => import('#app/shared/controllers/household_sharing_controller');
const AiAssistantController = () => import('#app/shared/controllers/ai_assistant_controller');

function publicPages() {
	router.get('/', [HomeController, 'render']).as('home');
	router.get('recipe-app', [RecipeAppController, 'render']).as('features.recipes');
	router.get('expiry-dates', [ExpiryDatesController, 'render']).as('features.expiry');
	router.get('shopping-list', [ShoppingListController, 'render']).as('features.shopping');
	router.get('price-tracker', [PriceTrackerController, 'render']).as('features.prices');
	router.get('household-sharing', [HouseholdSharingController, 'render']).as('features.sharing');
	router.get('ai-assistant', [AiAssistantController, 'render']).as('features.assistant');
	router.get('legal', [LegalController, 'render']).as('legal.show');
}

/**
 * The French pages keep the addresses they had before the other languages.
 */
router.group(publicPages).use(middleware.pageLocale());

router
	.group(publicPages)
	.prefix(':locale')
	.where('locale', new RegExp(`^(${locales.filter((locale) => locale !== defaultLocale).join('|')})$`))
	.as('localized')
	.use(middleware.pageLocale());

router.get('up', [LivenessController, 'execute']).as('up');

router.get('health', [HealthChecksController, 'execute']).as('health');

router.get('robots.txt', [RobotsController, 'execute']).as('robots');

router.get('sitemap.xml', [SitemapController, 'execute']).as('sitemap');
