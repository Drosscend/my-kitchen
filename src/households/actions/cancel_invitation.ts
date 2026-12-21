import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdInvitationRepository } from '#households/repositories/household_invitation_repository';
import { HouseholdRepository } from '#households/repositories/household_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { NotCreatorError } from '#households/domain/household';
import type { InvitationNotFoundError } from '#households/domain/household_invitation';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type CancelInvitationResult = Result<void, NotCreatorError | InvitationNotFoundError>;

@inject()
export class CancelInvitation {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		invitationId: vine.string(),
	});

	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly households: HouseholdRepository,
		private readonly invitations: HouseholdInvitationRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof CancelInvitation.validator>): Promise<CancelInvitationResult> {
		const { householdId, invitationId } = await CancelInvitation.validator.validate(input);

		return this.transactions.run(async (): Promise<CancelInvitationResult> => {
			await this.households.lock(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (role !== 'creator') {
				return err({ type: 'not_creator' });
			}

			const isDeleted = await this.invitations.deleteFromHousehold(householdId, invitationId);

			return isDeleted ? ok(undefined) : err({ type: 'invitation_not_found' });
		});
	}
}
