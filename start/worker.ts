import app from '@adonisjs/core/services/app';
import logger from '@adonisjs/core/services/logger';
import { queueWorker } from '#shared/services/queue_worker';

void app.ready(() => {
	queueWorker.start().catch((error) => logger.error({ err: error }, 'queue worker stopped'));
});

app.terminating(() => queueWorker.stop());
