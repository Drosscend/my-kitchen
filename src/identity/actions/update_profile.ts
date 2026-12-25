import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { locales } from '#core/domain/locale';
import { knownTimeZone } from '#core/domain/time_zone';
import { ok, type Result } from '#core/result';
import { MAX_NAME_LENGTH, validateFirstName, type InvalidFirstNameError, type User } from '#identity/domain/user';
import { UserRepository } from '#identity/repositories/user_repository';
import type { InferInput } from '@vinejs/vine/types';

@inject()
export class UpdateProfile {
	static readonly validator = vine.create({
		name: vine.string().trim().maxLength(MAX_NAME_LENGTH),
		locale: vine.enum(locales),
		timeZone: vine.string().transform(knownTimeZone),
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

		await this.users.updateProfile(actor.getIdentifier(), {
			name: name.value,
			locale: validated.locale,
			timeZone: validated.timeZone,
		});

		return ok(undefined);
	}
}
