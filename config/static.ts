import { defineConfig } from '@adonisjs/static'

const staticServerConfig = defineConfig({
  enabled: true,
  etag: true,
  lastModified: true,
  dotFiles: 'ignore',

  /**
   * Vite names its files after their content: a new build gets new
   * URLs, so browsers keep these for good. The other public files
   * (service worker, manifest, icons) keep being revalidated.
   */
  headers: (path) =>
    /[\\/]assets[\\/]/.test(path) ? { 'Cache-Control': 'public, max-age=31536000, immutable' } : {},
})

export default staticServerConfig
