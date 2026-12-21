import { inject } from '@adonisjs/core';
import mail from '@adonisjs/mail/services/main';
import vine from '@vinejs/vine';
import Provider from 'oidc-provider';
import { MCP_SCOPE, mcpResourceUrl } from '#config/mcp';
import { AccountAlert } from '#identity/events/account_alert';
import ConnectedApplicationMail from '#identity/mails/connected_application_mail';
import { OAuthModelRepository } from '#identity/repositories/oauth_model_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

/**
 * Grants an assistant the kitchens of the actor through the MCP endpoint,
 * and returns the id of the grant. It keeps the name the assistant gave:
 * a client identified by a metadata document is not stored, so the
 * account page could not name it later.
 */
@inject()
export class AuthorizeClient {
	static readonly validator = vine.create({
		clientId: vine.string(),
		clientName: vine.string(),
	});

	constructor(
		private readonly provider: Provider,
		private readonly models: OAuthModelRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof AuthorizeClient.validator>) {
		const { clientId, clientName } = await AuthorizeClient.validator.validate(input);
		const grant = new this.provider.Grant({ accountId: actor.id, clientId });
		grant.addOIDCScope('openid offline_access');
		grant.addResourceScope(mcpResourceUrl, MCP_SCOPE);

		const grantId = await this.transactions.run(async () => {
			const id = await grant.save();
			await this.models.nameGrant(id, clientName);

			return id;
		});

		await mail.sendLater(new ConnectedApplicationMail(actor.email, clientName, new Date()));
		await AccountAlert.dispatch(actor, { type: 'application_connected', clientName });

		return grantId;
	}
}
