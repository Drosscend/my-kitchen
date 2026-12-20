import app from '@adonisjs/core/services/app';
import { OwnHouseholdQuery } from '#households/queries/own_household_query';
import { db } from '#shared/services/db';
import type { User } from '#identity/domain/user';

export async function ownHousehold(user: User) {
	const query = await app.container.make(OwnHouseholdQuery);

	return query.execute(user.getIdentifier());
}

/**
 * Where the pages of a user's own household live, such as
 * `${await householdPath(user)}/inventory`.
 */
export async function householdPath(user: User) {
	const householdId = await ownHousehold(user);

	return `/households/${householdId.toString()}`;
}

/**
 * Makes a user a member of the household another one opened at sign-up.
 */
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
