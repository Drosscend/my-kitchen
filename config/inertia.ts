import { defineConfig } from '@adonisjs/inertia'

const inertiaConfig = defineConfig({
  ssr: {
    enabled: true,
    entrypoint: 'inertia/ssr.tsx',

    /**
     * Only the pages search engines index are rendered on the server;
     * everything else sits behind a session or has nothing to rank.
     */
    pages: (_, page) => page === 'home' || page === 'legal/show' || page.startsWith('features/'),
  },
})

export default inertiaConfig
