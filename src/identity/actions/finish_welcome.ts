import { inject } from '@adonisjs/core';
import { UserRepository } from '#identity/repositories/user_repository';
import type { User } from '#identity/domain/user';

@inject()
export class FinishWelcome {
	constructor(private readonly users: UserRepository) {}

	async execute(actor: User) {
		await this.users.markWelcomed(actor.getIdentifier(), new Date());
	}
}
