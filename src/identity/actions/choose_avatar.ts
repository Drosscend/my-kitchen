import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { AVATARS } from '#core/domain/avatar';
import { UserRepository } from '#identity/repositories/user_repository';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

@inject()
export class ChooseAvatar {
	static readonly validator = vine.create({
		avatar: vine.enum(AVATARS),
	});

	constructor(private readonly users: UserRepository) {}

	async execute(actor: User, input: InferInput<typeof ChooseAvatar.validator>) {
		const { avatar } = await ChooseAvatar.validator.validate(input);

		await this.users.updateAvatar(actor.getIdentifier(), avatar);
	}
}
