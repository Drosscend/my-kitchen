import { appUrl } from '#config/app';
import type { HttpContext } from '@adonisjs/core/http';

/**
 * A crawler has to fetch a page to read its noindex tag, so only the MCP endpoint is disallowed.
 */
export default class RobotsController {
	execute({ response }: HttpContext) {
		response.header('content-type', 'text/plain; charset=utf-8');

		return `User-agent: *\nDisallow: /mcp\n\nSitemap: ${new URL('/sitemap.xml', appUrl).href}\n`;
	}
}
