import router from '@adonisjs/core/services/router';
import { middleware } from '#start/kernel';
import { mcpThrottle } from '#start/limiter';

const McpController = () => import('#app/mcp/controllers/mcp_controller');
const ProtectedResourceController = () => import('#app/mcp/controllers/protected_resource_controller');

/**
 * GET and DELETE reach the handler too, which answers them per the spec. The body is read last, so no stranger fills
 * the memory.
 */
router
	.route('mcp', ['POST', 'GET', 'DELETE'], [McpController, 'execute'])
	.as('mcp')
	.use([middleware.mcpAuth(), mcpThrottle, middleware.body()]);

/**
 * Some clients look for the protected resource metadata at the root first (RFC 9728).
 */
router
	.get('.well-known/oauth-protected-resource/mcp', [ProtectedResourceController, 'execute'])
	.as('mcp.protected_resource');

router
	.get('.well-known/oauth-protected-resource', [ProtectedResourceController, 'execute'])
	.as('mcp.protected_resource.root');
