import { inject } from '@adonisjs/core';
import BodyParserMiddleware from '@adonisjs/core/bodyparser_middleware';
import { withStorableTexts } from '#app/shared/storable_texts';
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
		if (ctx.route?.pattern === '/mcp') {
			return next();
		}

		return this.bodyParser.handle(ctx, () => {
			ctx.params = withStorableTexts(ctx.params);
			ctx.request.updateQs(withStorableTexts(ctx.request.qs()));
			ctx.request.updateBody(withStorableTexts(ctx.request.body()));

			return next();
		});
	}
}
