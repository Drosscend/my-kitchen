import { defineConfig } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import proxyAddr from 'proxy-addr'
import env from '#start/env'

export const appUrl = env.get('APP_URL')

export const http = defineConfig({
  generateRequestId: true,

  /**
   * Honor X-Forwarded-* headers only when the direct peer is the
   * local reverse proxy (on the Docker network in production,
   * loopback in development). request.ip() then returns
   * the real client address, which the per-IP rate limiters rely on.
   */
  trustProxy: proxyAddr.compile(['loopback', 'linklocal', 'uniquelocal']),

  /**
   * Inertia sends PUT, PATCH and DELETE as they are: no form needs the
   * "_method" parameter.
   */
  allowMethodSpoofing: false,
  useAsyncLocalStorage: false,
  redirect: {
    /**
     * When enabled, all redirects automatically carry over the current
     * request's query string parameters to the redirect destination.
     * Use withQs(false) to opt out for a specific redirect.
     */
    forwardQueryString: true,
  },
  cookie: {
    domain: '',
    path: '/',
    maxAge: '2h',
    httpOnly: true,
    secure: app.inProduction,
    sameSite: 'lax',
  },
})
