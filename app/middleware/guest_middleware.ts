import type { Authenticators } from '@adonisjs/auth/types';
import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';

export default class GuestMiddleware {
	async handle(ctx: HttpContext, next: NextFn, options: { guards?: (keyof Authenticators)[] } = {}) {
		for (const guard of options.guards || [ctx.auth.defaultGuard]) {
			const isAuthenticated = await ctx.auth.use(guard).check();

			if (isAuthenticated) {
				ctx.session.reflash();

				return ctx.response.redirect().withQs().toRoute('households.section', { section: 'inventory' });
			}
		}

		return next();
	}
}
