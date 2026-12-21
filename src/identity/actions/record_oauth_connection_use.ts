import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { OAuthModelRepository } from '#identity/repositories/oauth_model_repository';
import type { OAuthConnectionNotFoundError } from '#identity/actions/revoke_oauth_connection';
import type { InferInput } from '@vinejs/vine/types';

/**
 * Dates the last call of a connected assistant, shown on the account page. A token stored by a refresh under way when
 * its connection was revoked outlives it: its call is refused.
 */
@inject()
export class RecordOAuthConnectionUse {
	static readonly validator = vine.create({
		grantId: vine.string(),
	});

	constructor(private readonly models: OAuthModelRepository) {}

	async execute(
		input: InferInput<typeof RecordOAuthConnectionUse.validator>,
	): Promise<Result<void, OAuthConnectionNotFoundError>> {
		const { grantId } = await RecordOAuthConnectionUse.validator.validate(input);
		const isConnected = await this.models.touchGrant(grantId, new Date());

		return isConnected ? ok(undefined) : err({ type: 'oauth_connection_not_found' });
	}
}
