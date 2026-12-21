import { inject } from '@adonisjs/core';
import BodyParserMiddleware from '@adonisjs/core/bodyparser_middleware';
import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';

/**
 * Leaves the body of the MCP endpoint to its route, which reads it once it
 * knows who calls.
 */
@inject()
export default class PageBodyParserMiddleware {
	constructor(private readonly bodyParser: BodyParserMiddleware) {}

	async handle(ctx: HttpContext, next: NextFn) {
		return ctx.route?.pattern === '/mcp' ? next() : this.bodyParser.handle(ctx, next);
	}
}
