import router from '@adonisjs/core/services/router';
import server from '@adonisjs/core/services/server';

server.errorHandler(() => import('#app/shared/exceptions/handler'));

server.use([
	() => import('#app/shared/middleware/container_bindings_middleware'),
	() => import('#app/shared/middleware/locale_middleware'),
	() => import('#app/oauth/middleware/oauth_provider_middleware'),
	() => import('@adonisjs/static/static_middleware'),
	() => import('@adonisjs/cors/cors_middleware'),
	() => import('@adonisjs/vite/vite_middleware'),
	() => import('#app/shared/middleware/inertia_middleware'),
]);

router.use([
	() => import('#app/shared/middleware/page_body_parser_middleware'),
	() => import('@adonisjs/session/session_middleware'),
	() => import('@adonisjs/shield/shield_middleware'),
	() => import('@adonisjs/auth/initialize_auth_middleware'),
	() => import('#app/identity/middleware/silent_auth_middleware'),
	() => import('#app/identity/middleware/user_locale_middleware'),
]);

export const middleware = router.named({
	guest: () => import('#app/identity/middleware/guest_middleware'),
	auth: () => import('#app/identity/middleware/auth_middleware'),
	verified: () => import('#app/identity/middleware/verified_email_middleware'),
	household: () => import('#app/households/middleware/household_middleware'),
	mcpAuth: () => import('#app/mcp/middleware/mcp_auth_middleware'),
	pageLocale: () => import('#app/shared/middleware/page_locale_middleware'),
	body: () => import('@adonisjs/core/bodyparser_middleware'),
});
