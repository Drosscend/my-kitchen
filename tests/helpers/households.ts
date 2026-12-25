import app from '@adonisjs/core/services/app';
import { OwnHouseholdQuery } from '#households/queries/own_household_query';
import { db } from '#shared/services/db';
import type { User } from '#identity/domain/user';
import type { ApiResponse } from '@japa/api-client';

export async function ownHousehold(user: User) {
	const query = await app.container.make(OwnHouseholdQuery);

	return query.execute(user.getIdentifier());
}

export async function householdPath(user: User) {
	const householdId = await ownHousehold(user);

	return `/households/${householdId.toString()}`;
}

export async function joinHousehold(user: User, owner: User) {
	const ownerHouseholdId = await ownHousehold(owner);
	await db
		.insertInto('household_members')
		.values({ household_id: ownerHouseholdId.toString(), user_id: user.id })
		.execute();
}

export async function memberEmails(owner: User) {
	const ownerHouseholdId = await ownHousehold(owner);

	const rows = await db
		.selectFrom('household_members')
		.innerJoin('users', 'users.id', 'household_members.user_id')
		.select('users.email')
		.where('household_members.household_id', '=', ownerHouseholdId.toString())
		.orderBy('users.email')
		.execute();

	return rows.map(({ email }) => email);
}

export function invitationPathOf(response: ApiResponse) {
	// SAFETY: the route that makes a link flashes its address.
	const link = response.flashMessages().invitationLink as string;

	return new URL(link).pathname;
}
