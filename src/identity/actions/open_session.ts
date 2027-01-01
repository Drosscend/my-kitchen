import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { deviceOf } from '#identity/domain/device';
import { SessionIdentifier } from '#identity/domain/session_identifier';
import { SessionRepository } from '#identity/repositories/session_repository';
import { UserRepository } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

@inject()
export class OpenSession {
	static readonly validator = vine.create({
		userAgent: vine.string().optional(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly sessions: SessionRepository,
		private readonly transactions: TransactionManager,
	) {}

	/**
	 * A password changed since it was checked opens nothing: the change has already closed the other sessions, and would
	 * miss this one. The identifier then leads to no account.
	 */
	async execute(actor: User, input: InferInput<typeof OpenSession.validator>) {
		const { userAgent = '' } = await OpenSession.validator.validate(input);
		const id = SessionIdentifier.generate();

		await this.transactions.run(async () => {
			const user = await this.users.lockUserById(actor.getIdentifier());

			if (user?.passwordHash === actor.passwordHash) {
				await this.sessions.create({
					id,
					userId: actor.getIdentifier(),
					...deviceOf(userAgent),
					lastUsedAt: new Date(),
				});
			}
		});

		return id.toString();
	}
}
