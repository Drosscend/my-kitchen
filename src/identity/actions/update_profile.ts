import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { ok, type Result } from '#core/result';
import { MAX_NAME_LENGTH, validateFirstName, type InvalidFirstNameError, type User } from '#identity/domain/user';
import { UserRepository } from '#identity/repositories/user_repository';
import type { InferInput } from '@vinejs/vine/types';

@inject()
export class UpdateProfile {
	static readonly validator = vine.create({
		name: vine.string().trim().maxLength(MAX_NAME_LENGTH),
	});

	constructor(private readonly users: UserRepository) {}

	async execute(
		actor: User,
		input: InferInput<typeof UpdateProfile.validator>,
	): Promise<Result<void, InvalidFirstNameError>> {
		const validated = await UpdateProfile.validator.validate(input);
		const name = validateFirstName(validated.name);

		if (!name.ok) {
			return name;
		}

		await this.users.updateName(actor.getIdentifier(), name.value);

		return ok(undefined);
	}
}
