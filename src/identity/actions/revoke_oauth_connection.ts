import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { OAuthModelRepository } from '#identity/repositories/oauth_model_repository';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

export interface OAuthConnectionNotFoundError {
	type: 'oauth_connection_not_found';
}

/**
 * Deletes the grant with its codes and tokens: the assistant has to go
 * through the authorization again.
 */
@inject()
export class RevokeOAuthConnection {
	static readonly validator = vine.create({
		connectionId: vine.string(),
	});

	constructor(private readonly models: OAuthModelRepository) {}

	async execute(
		actor: User,
		input: InferInput<typeof RevokeOAuthConnection.validator>,
	): Promise<Result<void, OAuthConnectionNotFoundError>> {
		const { connectionId } = await RevokeOAuthConnection.validator.validate(input);
		const isDeleted = await this.models.deleteGrant(actor.getIdentifier(), connectionId);

		return isDeleted ? ok(undefined) : err({ type: 'oauth_connection_not_found' });
	}
}
