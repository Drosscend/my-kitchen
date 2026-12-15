import BaseInertiaMiddleware from '@adonisjs/inertia/inertia_middleware'
import UserTransformer from '#app/identity/transformers/user_transformer'
import { today } from '#inventory/domain/expiry'
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class InertiaMiddleware extends BaseInertiaMiddleware {
  share(ctx: HttpContext) {
    /**
     * The share method is called everytime an Inertia page is rendered. In
     * certain cases, a page may get rendered before the session middleware
     * or the auth middleware are executed. For example: During a 404 request.
     *
     * In that case, we must always assume that HttpContext is not fully hydrated
     * with all the properties
     */
    // SAFETY: Adonis may invoke this hook before auth middleware hydrates the context.
    const { auth } = ctx as Partial<HttpContext>

    /**
     * Data shared with all Inertia pages. Make sure you are using
     * transformers for rich data-types like Models.
     */
    return {
      errors: ctx.inertia.always(this.getValidationErrors(ctx)),
      user: ctx.inertia.always(auth?.user ? UserTransformer.transform(auth.user) : undefined),
      today: today(),
    }
  }

  /**
   * The flash bag is sent to every Inertia page as a top-level "flash" field
   * (a sibling of "props") and is read on the client using "usePage().flash".
   *
   * Just like the share method, the flash method may run before the session
   * middleware, so HttpContext must be treated as partially hydrated.
   */
  flash(ctx: HttpContext) {
    // SAFETY: Adonis may invoke this hook before session middleware hydrates the context.
    const { session } = ctx as Partial<HttpContext>

    // SAFETY: This application only flashes strings under the `error` and `success` keys,
    // an analytics event under the `event` key, and the item that just joined the shopping list,
    // or was there already, under the `listed` key, and the ingredient a purchase went to under `stored`.
    return {
      error: session?.flashMessages.get('error') as string | undefined,
      success: session?.flashMessages.get('success') as string | undefined,
      event: session?.flashMessages.get('event') as
        | { name: string; data?: Record<string, string | number | boolean> }
        | undefined,
      listed: session?.flashMessages.get('listed') as
        | { id: string; name: string; added: boolean }
        | undefined,
      stored: session?.flashMessages.get('stored') as { id: string } | undefined,
    }
  }

  async handle(ctx: HttpContext, next: NextFn) {
    await this.init(ctx)

    const output = await next()
    this.dispose(ctx)

    return output
  }
}

declare module '@adonisjs/inertia/types' {
  type MiddlewareSharedProps = InferSharedProps<InertiaMiddleware>
  export interface SharedProps extends MiddlewareSharedProps {}
}
