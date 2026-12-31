import { inject } from '@adonisjs/core';
import { suggestedShops } from '#inventory/domain/spending';
import { KnownShopsQuery } from '#inventory/queries/known_shops_query';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

@inject()
export class SuggestedShopsQuery {
	constructor(private readonly knownShops: KnownShopsQuery) {}

	async execute(actor: User, householdId: HouseholdIdentifier) {
		const known = await this.knownShops.execute(actor, householdId);

		return known && suggestedShops(known, actor.locale);
	}
}
