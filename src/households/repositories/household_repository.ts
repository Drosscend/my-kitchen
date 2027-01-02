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
 * A household spans two tables: the Action calling `create` owns the transaction that keeps them together.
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
	 * Always in the same order, so two members of the same households never wait for each other.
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

	async replaceName(creatorId: UserIdentifier, { from, to }: { from: string; to: string }) {
		const result = await this.transactions
			.currentDatabase()
			.updateTable('households')
			.set({ name: to })
			.where('creator_id', '=', creatorId.toString())
			.where('name', '=', from)
			.executeTakeFirst();

		return result.numUpdatedRows > 0n;
	}

	async addMember(id: HouseholdIdentifier, userId: UserIdentifier) {
		const result = await this.transactions
			.currentDatabase()
			.insertInto('household_members')
			.values({ household_id: id.toString(), user_id: userId.toString() })
			.onConflict((conflict) => conflict.columns(['household_id', 'user_id']).doNothing())
			.executeTakeFirst();

		return (result.numInsertedOrUpdatedRows ?? 0n) > 0n;
	}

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
			.where((where) =>
				where.not(
					where.exists(
						where
							.selectFrom('household_members')
							.select('household_members.user_id')
							.where('household_members.household_id', '=', id.toString()),
					),
				),
			)
			.execute();
	}
}
