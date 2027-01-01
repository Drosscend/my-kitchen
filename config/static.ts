import { defineConfig } from '@adonisjs/static';

const staticServerConfig = defineConfig({
	enabled: true,
	etag: true,
	lastModified: true,
	dotFiles: 'ignore',

	/**
	 * Vite names its files after their content: a new build gets new
	 * URLs, so browsers keep these for good. An avatar is kept a day,
	 * or it would blink when somebody picks it. The other public files
	 * (service worker, manifest, icons) keep being revalidated.
	 */
	headers: (path) => {
		if (/[\\/]assets[\\/]/.test(path)) {
			return { 'Cache-Control': 'public, max-age=31536000, immutable' };
		}

		return /[\\/]avatars[\\/]/.test(path) ? { 'Cache-Control': 'public, max-age=86400' } : {};
	},
});

export default staticServerConfig;
