import { KyselyQueueSchemaService } from '@adonisjs/queue/drivers/kysely_adapter';
import type { Kysely } from 'kysely';

export async function up(db: Kysely<unknown>) {
	const queueSchema = new KyselyQueueSchemaService(db, { dialect: 'postgres' });
	await queueSchema.createJobsTable();
	await queueSchema.createSchedulesTable();
}

export async function down(db: Kysely<unknown>) {
	const queueSchema = new KyselyQueueSchemaService(db, { dialect: 'postgres' });
	await queueSchema.dropSchedulesTable();
	await queueSchema.dropJobsTable();
}
