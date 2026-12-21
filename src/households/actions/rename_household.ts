import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdRepository } from '#households/repositories/household_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { NotCreatorError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type RenameHouseholdResult = Result<void, NotCreatorError>;

@inject()
export class RenameHousehold {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		name: vine.string().trim().minLength(1).maxLength(100),
	});

	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly households: HouseholdRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof RenameHousehold.validator>): Promise<RenameHouseholdResult> {
		const { householdId, name } = await RenameHousehold.validator.validate(input);

		return this.transactions.run(async (): Promise<RenameHouseholdResult> => {
			await this.households.lock(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (role !== 'creator') {
				return err({ type: 'not_creator' });
			}

			await this.households.rename(householdId, name);

			return ok(undefined);
		});
	}
}
