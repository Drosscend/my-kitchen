import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { ReceiptReadingRepository } from '#inventory/repositories/receipt_reading_repository';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { ReceiptNotFoundError } from '#inventory/domain/receipt';
import type { InferInput } from '@vinejs/vine/types';

type DiscardReceiptResult = Result<void, HouseholdNotFoundError | ReceiptNotFoundError>;

@inject()
export class DiscardReceipt {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
	});

	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly readings: ReceiptReadingRepository,
	) {}

	async execute(actor: User, input: InferInput<typeof DiscardReceipt.validator>): Promise<DiscardReceiptResult> {
		const { householdId, id } = await DiscardReceipt.validator.validate(input);
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return err({ type: 'household_not_found' });
		}

		const isCleared = await this.readings.clear(householdId, id);

		return isCleared ? ok(undefined) : err({ type: 'receipt_not_found' });
	}
}
