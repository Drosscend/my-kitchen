import { inject } from '@adonisjs/core';
import { CreateHousehold } from '#households/actions/create_household';
import type { AccountCreated } from '#identity/events/account_created';

@inject()
export default class CreateOwnHouseholdOnAccountCreated {
	constructor(private readonly createHousehold: CreateHousehold) {}

	async handle({ user }: AccountCreated) {
		await this.createHousehold.execute(user);
	}
}
