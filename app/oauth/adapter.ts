import app from '@adonisjs/core/services/app';
import { OAuthModelRepository } from '#identity/repositories/oauth_model_repository';
import type { Adapter, AdapterPayload } from 'oidc-provider';

async function repository() {
	return app.container.make(OAuthModelRepository);
}

/**
 * Bridges the storage contract of oidc-provider to the Postgres
 * repository. The provider builds one instance per model kind.
 */
export class OAuthAdapter implements Adapter {
	constructor(private readonly kind: string) {}

	async upsert(id: string, payload: AdapterPayload, expiresIn: number) {
		const models = await repository();
		await models.upsert(this.kind, id, payload, expiresIn);
	}

	async find(id: string) {
		const models = await repository();

		return models.find(this.kind, id);
	}

	async findByUid(uid: string) {
		const models = await repository();

		return models.findByUid(this.kind, uid);
	}

	/**
	 * The device flow, the only user of user codes, is disabled.
	 */
	async findByUserCode() {
		return undefined;
	}

	async consume(id: string) {
		const models = await repository();
		await models.consume(this.kind, id);
	}

	async destroy(id: string) {
		const models = await repository();
		await models.destroy(this.kind, id);
	}

	async revokeByGrantId(grantId: string) {
		const models = await repository();
		await models.revokeByGrantId(grantId);
	}
}
