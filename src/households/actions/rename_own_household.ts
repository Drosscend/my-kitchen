import { inject } from '@adonisjs/core';
import i18nManager from '@adonisjs/i18n/services/main';
import { locales } from '#core/domain/locale';
import { HouseholdRepository } from '#households/repositories/household_repository';
import type { User } from '#identity/domain/user';

/**
 * Gives the own household the new first name of its creator, in the language it was named in. A household someone named
 * keeps its name.
 */
@inject()
export class RenameOwnHousehold {
	constructor(private readonly households: HouseholdRepository) {}

	async execute(actor: User, newName: string) {
		for (const locale of locales) {
			const i18n = i18nManager.locale(locale);

			const isRenamed = await this.households.replaceName(actor.getIdentifier(), {
				from: i18n.t('defaults.household_name', { name: actor.name }),
				to: i18n.t('defaults.household_name', { name: newName }),
			});

			if (isRenamed) {
				return;
			}
		}
	}
}
