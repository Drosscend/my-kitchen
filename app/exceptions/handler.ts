import { errors as authErrors } from '@adonisjs/auth'
import { ExceptionHandler, type HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import { errors as limiterErrors } from '@adonisjs/limiter'
import type { StatusPageRange, StatusPageRenderer } from '@adonisjs/core/types/http'

export default class HttpExceptionHandler extends ExceptionHandler {
  protected debug = !app.inProduction

  protected renderStatusPages = app.inProduction

  protected statusPages = {
    '404': (_, { inertia }) => inertia.render('errors/not_found', {}),
    '500..599': (_, { inertia }) => inertia.render('errors/server_error', {}),
  } satisfies Record<StatusPageRange, StatusPageRenderer>

  async handle(error: unknown, ctx: HttpContext) {
    /**
     * The auth package flashes its English message before redirecting.
     * The page asked for, such as the consent page of an assistant, is
     * reached again after login. `withIntendedUrl` skips ajax requests,
     * which an Inertia visit is too.
     */
    if (error instanceof authErrors.E_UNAUTHORIZED_ACCESS && ctx.session) {
      if (ctx.request.method() === 'GET' && ctx.request.header('x-inertia')) {
        ctx.session.setIntendedUrl(ctx.request.url(true))
      }

      ctx.session.flash('error', 'Connecte-toi pour continuer')
      return ctx.response.redirect().withIntendedUrl().toRoute('session.create')
    }

    /**
     * A throttled form submission comes back to the form with a
     * message, instead of the bare 429 page the limiter would send.
     */
    if (
      error instanceof limiterErrors.E_TOO_MANY_REQUESTS &&
      ctx.session &&
      ctx.request.method() !== 'GET' &&
      ctx.request.accepts(['html', 'json']) === 'html'
    ) {
      ctx.session.flash('error', 'Trop de tentatives, réessaie dans quelques minutes')
      return ctx.response.redirect().back()
    }

    return super.handle(error, ctx)
  }
}
