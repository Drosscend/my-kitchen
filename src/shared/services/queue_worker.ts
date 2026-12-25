import app from '@adonisjs/core/services/app';
import logger from '@adonisjs/core/services/logger';
import { Worker } from '@adonisjs/queue';
import { kysely } from '@adonisjs/queue/drivers/kysely_adapter';
import { db } from '#shared/services/db';

export const queueWorker = new Worker({
	default: 'postgres',
	adapters: { postgres: kysely(db, { dialect: 'postgres' }) },
	// The morning digest holds one place while it runs: the account mails go through the other.
	worker: { concurrency: 2 },
	autoLoadJobs: false,
	jobFactory: (job) => app.container.make(job),
	logger,
});
