import { inject } from '@adonisjs/core';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { UserIdentifier } from '#identity/domain/user_identifier';

interface CreateHouseholdPayload {
	id: HouseholdIdentifier;
	name: string;
	creatorId: UserIdentifier;
}

/**
 * A household spans two tables: the Action calling `create` owns the
 * transaction that keeps them together.
 */
@inject()
export class HouseholdRepository {
	constructor(private readonly transactions: TransactionManager) {}

	async create(payload: CreateHouseholdPayload) {
		const database = this.transactions.currentDatabase();

		await database
			.insertInto('households')
			.values({
				id: payload.id.toString(),
				name: payload.name,
				creator_id: payload.creatorId.toString(),
			})
			.execute();
		await database
			.insertInto('household_members')
			.values({ household_id: payload.id.toString(), user_id: payload.creatorId.toString() })
			.execute();
	}

	/**
	 * Holds the household until the end of the transaction: who belongs to
	 * it and who manages it, read after this, stay true until the commit.
	 * The rows that only refer to it are let through, as `HouseholdLock` does.
	 */
	async lock(id: HouseholdIdentifier) {
		const household = await this.transactions
			.currentDatabase()
			.selectFrom('households')
			.select('name')
			.where('id', '=', id.toString())
			.forNoKeyUpdate()
			.executeTakeFirst();

		return household ?? null;
	}

	/**
	 * Locks every household of a member, always in the same order, so two
	 * members of the same ones never wait for each other.
	 */
	async lockOfMember(userId: UserIdentifier) {
		const households = await this.transactions
			.currentDatabase()
			.selectFrom('households')
			.select('id')
			.where('id', 'in', (eb) =>
				eb.selectFrom('household_members').select('household_id').where('user_id', '=', userId.toString()),
			)
			.orderBy('id')
			.forNoKeyUpdate()
			.execute();

		return households.map(({ id }) => HouseholdIdentifier.fromString(id));
	}

	async rename(id: HouseholdIdentifier, name: string) {
		await this.transactions
			.currentDatabase()
			.updateTable('households')
			.set({ name })
			.where('id', '=', id.toString())
			.execute();
	}

	/**
	 * Joining twice changes nothing.
	 */
	async addMember(id: HouseholdIdentifier, userId: UserIdentifier) {
		await this.transactions
			.currentDatabase()
			.insertInto('household_members')
			.values({ household_id: id.toString(), user_id: userId.toString() })
			.onConflict((conflict) => conflict.columns(['household_id', 'user_id']).doNothing())
			.execute();
	}

	/**
	 * Returns whether the user was a member.
	 */
	async removeMember(id: HouseholdIdentifier, userId: UserIdentifier) {
		const result = await this.transactions
			.currentDatabase()
			.deleteFrom('household_members')
			.where('household_id', '=', id.toString())
			.where('user_id', '=', userId.toString())
			.executeTakeFirst();

		return result.numDeletedRows > 0n;
	}

	async deleteIfEmpty(id: HouseholdIdentifier) {
		await this.transactions
			.currentDatabase()
			.deleteFrom('households')
			.where('id', '=', id.toString())
			.where(({ not, exists, selectFrom }) =>
				not(
					exists(
						selectFrom('household_members')
							.select('household_members.user_id')
							.where('household_members.household_id', '=', id.toString()),
					),
				),
			)
			.execute();
	}
}
