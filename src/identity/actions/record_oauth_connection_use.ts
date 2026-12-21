import { inject } from '@adonisjs/core';
import { err, ok, type Result } from '#core/result';
import { OAuthModelRepository } from '#identity/repositories/oauth_model_repository';
import type { OAuthConnectionNotFoundError } from '#identity/actions/revoke_oauth_connection';

export interface RecordOAuthConnectionUseParams {
	grantId: string;
}

/**
 * Dates the last call of a connected assistant, shown on the account page. A token stored by a refresh under way when
 * its connection was revoked outlives it: its call is refused.
 */
@inject()
export class RecordOAuthConnectionUse {
	constructor(private readonly models: OAuthModelRepository) {}

	async execute(params: RecordOAuthConnectionUseParams): Promise<Result<void, OAuthConnectionNotFoundError>> {
		const isConnected = await this.models.touchGrant(params.grantId, new Date());

		return isConnected ? ok(undefined) : err({ type: 'oauth_connection_not_found' });
	}
}
