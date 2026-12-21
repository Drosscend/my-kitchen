import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { IngredientRepository } from '#inventory/repositories/ingredient_repository';
import { StockWriter, type StockChange } from '#inventory/services/stock_writer';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { Ingredient, IngredientNotFoundError } from '#inventory/domain/ingredient';
import type { InferInput } from '@vinejs/vine/types';

type ConsumeIngredientsResult = Result<
	StockChange[],
	HouseholdNotFoundError | (IngredientNotFoundError & { id: string })
>;

/**
 * What a recipe used, taken off the shelves in one go: nothing changes
 * when one of the ingredients is unknown.
 */
@inject()
export class ConsumeIngredients {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		items: vine.array(vine.object({ id: vine.string(), quantity: vine.number().min(0) })).minLength(1),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly ingredients: IngredientRepository,
		private readonly stock: StockWriter,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof ConsumeIngredients.validator>,
	): Promise<ConsumeIngredientsResult> {
		const { householdId, items } = await ConsumeIngredients.validator.validate(input);

		return this.transactions.run(async (): Promise<ConsumeIngredientsResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			const now = new Date();
			const changes = new Map<string, { before: Ingredient; after: Ingredient }>();

			for (const { id, quantity } of items) {
				const change = changes.get(id);
				const before = change?.before ?? (await this.ingredients.lock(householdId, id));

				if (!before) {
					return err({ type: 'ingredient_not_found', id });
				}

				changes.set(id, { before, after: (change?.after ?? before).adjustedBy(-quantity, now) });
			}

			const consumed: StockChange[] = [];

			for (const { before, after } of changes.values()) {
				const change = await this.stock.save(before, after);
				consumed.push(change);
			}

			return ok(consumed);
		});
	}
}
