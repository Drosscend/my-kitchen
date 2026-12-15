import app from '@adonisjs/core/services/app'
import { defineConfig } from '@adonisjs/shield'
import env from '#start/env'

/**
 * Origin of the self-hosted Umami instance, allowed as a script and
 * beacon source when configured.
 */
const umamiScriptUrl = env.get('UMAMI_SCRIPT_URL')
const umamiOrigin = umamiScriptUrl ? new URL(umamiScriptUrl).origin : null

const shieldConfig = defineConfig({
  /**
   * Content-Security-Policy, production only: the Vite dev server
   * relies on inline scripts (React refresh preamble) that a strict
   * policy would block.
   */
  csp: {
    enabled: app.inProduction,
    directives: {
      defaultSrc: [`'self'`],
      scriptSrc: [`'self'`, '@nonce', ...(umamiOrigin ? [umamiOrigin] : [])],
      /**
       * unsafe-inline is required for style attributes: Base UI and
       * the toaster position their elements with inline styles.
       */
      styleSrc: [`'self'`, `'unsafe-inline'`],
      imgSrc: [`'self'`, 'data:'],
      connectSrc: [`'self'`, ...(umamiOrigin ? [umamiOrigin] : [])],
      objectSrc: [`'none'`],
      baseUri: [`'self'`],
      formAction: [`'self'`],
    },
    reportOnly: false,
  },
  csrf: {
    enabled: true,

    /**
     * The cooking state is updated by phones without a session, the demo
     * session opened by visitors without one, the MCP endpoint by bearer
     * clients, the one-click unsubscribe by mailboxes: none of them can
     * carry a CSRF token.
     */
    exceptRoutes: ['/cook/:code/state', '/cook/demo', '/mcp', '/notifications/unsubscribe/:token'],
    enableXsrfCookie: true,
    methods: ['POST', 'PUT', 'PATCH', 'DELETE'],
  },
  xFrame: {
    enabled: true,

    /**
     * Only the site itself may frame its pages: the home page embeds
     * the cooking demo.
     */
    action: 'SAMEORIGIN',
  },
  hsts: {
    enabled: true,
    maxAge: '180 days',
  },
  contentTypeSniffing: {
    enabled: true,
  },
})

export default shieldConfig
