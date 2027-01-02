import { inject } from '@adonisjs/core';
import { RenameOwnHousehold } from '#households/actions/rename_own_household';
import type { UserRenamed } from '#identity/events/user_renamed';

@inject()
export default class RenameOwnHouseholdOnUserRenamed {
	constructor(private readonly renameOwnHousehold: RenameOwnHousehold) {}

	async handle({ user, newName }: UserRenamed) {
		await this.renameOwnHousehold.execute(user, newName);
	}
}
