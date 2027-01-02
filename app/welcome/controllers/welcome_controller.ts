import { inject } from '@adonisjs/core';
import { HouseholdOverview } from '#app/households/household_overview';
import AccountDetailsTransformer from '#app/identity/transformers/account_details_transformer';
import CatalogTransformer from '#app/inventory/transformers/catalog_transformer';
import { sampleKitchen } from '#app/welcome/sample_kitchen';
import SampleKitchenTransformer from '#app/welcome/transformers/sample_kitchen_transformer';
import { today } from '#core/dates';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { AccountDetailsQuery } from '#identity/queries/account_details_query';
import { catalogOptions } from '#inventory/domain/catalog';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class WelcomeController {
	constructor(
		private readonly accountDetails: AccountDetailsQuery,
		private readonly overview: HouseholdOverview,
	) {}

	/**
	 * A guest is welcomed in the household they joined: the one this device opened last, when there are several.
	 */
	async render({ auth, householdId, i18n, inertia, memberHouseholds }: HttpContext) {
		const user = auth.getUserOrFail();
		const joined = memberHouseholds.filter(({ isOwn }) => !isOwn);
		const shown = joined.find(({ id }) => id === householdId.toString()) ?? joined.at(0);

		const [account, overview] = await Promise.all([
			this.accountDetails.execute(user),
			this.overview.execute({ auth, householdId: shown ? HouseholdIdentifier.fromString(shown.id) : householdId }),
		]);

		return inertia.render('welcome/show', {
			account: AccountDetailsTransformer.transform(account),
			overview,
			sample: SampleKitchenTransformer.transform(sampleKitchen(i18n, today(user.timeZone))),
			catalog: CatalogTransformer.transform(catalogOptions()),
		});
	}
}
