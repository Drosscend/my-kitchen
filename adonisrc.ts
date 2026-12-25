import { readFile } from 'node:fs/promises';
import { indexEntities } from '@adonisjs/core';
import { defineConfig } from '@adonisjs/core/app';
import { indexPages } from '@adonisjs/inertia';
import { generateRegistry } from '@tuyau/core/hooks';

export default defineConfig({
	/*
  |--------------------------------------------------------------------------
  | Experimental flags
  |--------------------------------------------------------------------------
  |
  | The following features will be enabled by default in the next major release
  | of AdonisJS. You can opt into them today to avoid any breaking changes
  | during upgrade.
  |
  */
	experimental: {},

	/*
  |--------------------------------------------------------------------------
  | Commands
  |--------------------------------------------------------------------------
  |
  | List of ace commands to register from packages. The application commands
  | will be scanned automatically from the "./commands" directory.
  |
  */
	commands: [
		() => import('@adonisjs/core/commands'),
		() => import('@adonisjs/session/commands'),
		() => import('@adonisjs/inertia/commands'),
		() => import('@adonisjs/mail/commands'),
		() => import('@adonisjs/queue/commands'),
	],

	/*
  |--------------------------------------------------------------------------
  | Service providers
  |--------------------------------------------------------------------------
  |
  | List of service providers to import and register when booting the
  | application
  |
  */
	providers: [
		() => import('@adonisjs/core/providers/app_provider'),
		() => import('@adonisjs/core/providers/hash_provider'),
		{
			file: () => import('@adonisjs/core/providers/repl_provider'),
			environment: ['repl', 'test'],
		},
		() => import('@adonisjs/core/providers/vinejs_provider'),
		() => import('@adonisjs/core/providers/edge_provider'),
		() => import('@adonisjs/session/session_provider'),
		() => import('@adonisjs/vite/vite_provider'),
		() => import('@adonisjs/shield/shield_provider'),
		() => import('@adonisjs/static/static_provider'),
		() => import('@adonisjs/cors/cors_provider'),
		() => import('@adonisjs/inertia/inertia_provider'),
		() => import('@adonisjs/auth/auth_provider'),
		() => import('@adonisjs/i18n/i18n_provider'),
		() => import('@adonisjs/mail/mail_provider'),
		() => import('@adonisjs/queue/queue_provider'),
		() => import('@adonisjs/limiter/limiter_provider'),
		() => import('@adonisjs/ally/ally_provider'),
	],

	/*
  |--------------------------------------------------------------------------
  | Preloads
  |--------------------------------------------------------------------------
  |
  | List of modules to import before starting the application.
  |
  */
	preloads: [
		() => import('#start/routes'),
		() => import('#start/kernel'),
		() => import('#start/validator'),
		() => import('#start/view'),
		() => import('#start/events'),
		() => import('#start/mail'),
		() => import('#start/oauth'),
		{
			file: () => import('#start/scheduler'),
			environment: ['web'],
		},
		{
			file: () => import('#start/worker'),
			environment: ['web'],
		},
	],

	/*
  |--------------------------------------------------------------------------
  | Tests
  |--------------------------------------------------------------------------
  |
  | List of test suites to organize tests by their type. Feel free to remove
  | and add additional suites.
  |
  */
	tests: {
		suites: [
			{
				files: ['tests/unit/**/*.spec.{ts,js}', 'inertia/**/*.spec.{ts,js}'],
				name: 'unit',
				timeout: 2000,
			},
			{
				files: ['tests/functional/**/*.spec.{ts,js}'],
				name: 'functional',
				timeout: 30000,
			},
		],
		forceExit: true,
	},

	/*
  |--------------------------------------------------------------------------
  | Metafiles
  |--------------------------------------------------------------------------
  |
  | A collection of files you want to copy to the build folder when creating
  | the production build.
  |
  */
	metaFiles: [
		{
			pattern: 'resources/views/**/*.edge',
			reloadServer: false,
		},
		{
			pattern: 'public/**',
			reloadServer: false,
		},
		{
			pattern: 'resources/lang/**/*.{json,yaml,yml}',
			reloadServer: false,
		},
	],

	hooks: {
		init: [
			indexEntities({
				controllers: {
					enabled: true,
					source: './app',
					importAlias: '#app',
					glob: ['**/controllers/**/*.ts'],
				},
				transformers: {
					enabled: true,
					withSharedProps: true,
					source: './app',
					importAlias: '#app',
					glob: ['**/transformers/**/*.ts'],
					inertiaMiddlewareImportPath: '#app/shared/middleware/inertia_middleware',
				},
			}),
			indexPages({ framework: 'react' }),
			generateRegistry(),
		],
		buildStarting: [() => import('@adonisjs/vite/build_hook')],
		// A controller hands its form to an Action, which validates it: the validator it exposes types the route.
		routesScanning: [
			{
				run(_parent, routesScanner) {
					routesScanner.extractValidators(async (_route, controller) => {
						if (controller.method !== 'execute') {
							return undefined;
						}

						const source = await readFile(controller.path, 'utf8');

						if (!source.includes('static readonly validator =')) {
							return undefined;
						}

						return [{ name: `${controller.import.value}.validator`, import: controller.import }];
					});
				},
			},
		],
	},
});
