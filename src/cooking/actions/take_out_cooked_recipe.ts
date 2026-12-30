import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { SESSION_CODE_PATTERN, type SessionNotFoundError } from '#cooking/domain/cooking_session';
import { CookingSessionRepository } from '#cooking/repositories/cooking_session_repository';
import { err, type Result } from '#core/result';
import { TakeOutRecipe, type TakeOutRecipeResult } from '#recipes/actions/take_out_recipe';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

interface AlreadyTakenOutError {
	type: 'already_taken_out';
}

type TakeOutCookedRecipeResult = TakeOutRecipeResult | Result<never, SessionNotFoundError | AlreadyTakenOutError>;

/**
 * Several devices follow the same session: only the first one takes the ingredients out.
 */
@inject()
export class TakeOutCookedRecipe {
	static readonly validator = vine.create({
		code: vine.string().regex(SESSION_CODE_PATTERN),
		...TakeOutRecipe.validator.schema.omit(['householdId', 'recipeId']),
	});

	constructor(
		private readonly sessions: CookingSessionRepository,
		private readonly takeOutRecipe: TakeOutRecipe,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof TakeOutCookedRecipe.validator>,
	): Promise<TakeOutCookedRecipeResult> {
		const { code, ...takenOut } = await TakeOutCookedRecipe.validator.validate(input);

		return this.transactions.run(async (): Promise<TakeOutCookedRecipeResult> => {
			const session = await this.sessions.lockForPantry(code);

			if (!session?.householdId) {
				return err({ type: 'session_not_found' });
			}

			if (session.takenOutAt) {
				return err({ type: 'already_taken_out' });
			}

			const result = await this.takeOutRecipe.execute(actor, {
				...takenOut,
				householdId: session.householdId,
				recipeId: session.recipeId,
			});

			if (result.ok) {
				await this.sessions.markTakenOut(code, new Date());
			}

			return result;
		});
	}
}
