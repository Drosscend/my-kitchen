import { safeEqual } from '@adonisjs/core/helpers';
import env from '#start/env';
import { healthChecks } from '#start/health';
import type { HttpContext } from '@adonisjs/core/http';

export default class HealthChecksController {
	/**
	 * Without the secret of MONITORING_SECRET, a caller only gets the bare status.
	 */
	async execute({ request, response }: HttpContext) {
		const report = await healthChecks.run();
		const secret = env.get('MONITORING_SECRET');

		if (secret && !safeEqual(request.header('x-monitoring-secret') ?? '', secret)) {
			return report.isHealthy ? response.ok('ok') : response.serviceUnavailable('unhealthy');
		}

		return report.isHealthy ? response.ok(report) : response.serviceUnavailable(report);
	}
}
