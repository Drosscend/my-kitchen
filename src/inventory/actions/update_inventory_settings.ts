import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { defaultInventorySettings } from '#inventory/domain/inventory_settings';
import { CURRENCY_VALUES } from '#inventory/domain/spending';
import { InventorySettingsRepository } from '#inventory/repositories/inventory_settings_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { NotCreatorError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type UpdateInventorySettingsResult = Result<void, NotCreatorError>;

/**
 * The creator decides for the whole household, as for the expiry warnings. The dates and the prices said so far are kept.
 */
@inject()
export class UpdateInventorySettings {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		tracksExpiry: vine.boolean().optional(),
		tracksPrices: vine.boolean().optional(),
		currency: vine.enum(CURRENCY_VALUES).optional(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly settings: InventorySettingsRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof UpdateInventorySettings.validator>,
	): Promise<UpdateInventorySettingsResult> {
		const { householdId, tracksExpiry, tracksPrices, currency } =
			await UpdateInventorySettings.validator.validate(input);

		return this.transactions.run(async (): Promise<UpdateInventorySettingsResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (role !== 'creator') {
				return err({ type: 'not_creator' });
			}

			const current = (await this.settings.find(householdId)) ?? defaultInventorySettings(actor.locale);

			await this.settings.save(householdId, {
				tracksExpiry: tracksExpiry ?? current.tracksExpiry,
				tracksPrices: tracksPrices ?? current.tracksPrices,
				currency: currency ?? current.currency,
			});

			return ok(undefined);
		});
	}
}
