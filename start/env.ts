import { Env } from '@adonisjs/core/env';

const env = await Env.create(new URL('../', import.meta.url), {
	NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
	PORT: Env.schema.number(),
	HOST: Env.schema.string({ format: 'host' }),
	LOG_LEVEL: Env.schema.string(),
	APP_KEY: Env.schema.secret(),
	APP_URL: Env.schema.string({ format: 'url', tld: false }),
	DATABASE_URL: Env.schema.secret(),
	SESSION_DRIVER: Env.schema.enum(['cookie', 'memory'] as const),
	SMTP_HOST: Env.schema.string(),
	SMTP_PORT: Env.schema.number(),
	SMTP_USERNAME: Env.schema.string.optional(),
	SMTP_PASSWORD: Env.schema.secret.optional(),
	MAIL_FROM_ADDRESS: Env.schema.string(),
	MAIL_FROM_NAME: Env.schema.string(),
	UMAMI_SCRIPT_URL: Env.schema.string.optional(),
	UMAMI_WEBSITE_ID: Env.schema.string.optional(),
	MONITORING_SECRET: Env.schema.string.optional(),
	GOOGLE_CLIENT_ID: Env.schema.string.optional(),
	GOOGLE_CLIENT_SECRET: Env.schema.secret.optional(),
	VAPID_PUBLIC_KEY: Env.schema.string.optional(),
	VAPID_PRIVATE_KEY: Env.schema.secret.optional(),
	ANTHROPIC_API_KEY: Env.schema.secret.optional(),
});

try {
	const databaseUrl = new URL(env.get('DATABASE_URL').release());

	const isPostgresDatabaseUrl =
		['postgres:', 'postgresql:'].includes(databaseUrl.protocol) &&
		databaseUrl.hostname !== '' &&
		databaseUrl.pathname !== '' &&
		databaseUrl.pathname !== '/';

	if (!isPostgresDatabaseUrl) {
		throw new Error();
	}
} catch {
	throw new Error('Invalid environment variable "DATABASE_URL": expected a PostgreSQL connection URL');
}

export default env;
