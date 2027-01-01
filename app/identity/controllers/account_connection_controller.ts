import { inject } from '@adonisjs/core';
import { AccountMenu } from '#app/identity/account_menu';
import AccountDetailsTransformer from '#app/identity/transformers/account_details_transformer';
import { isGoogleSignInEnabled } from '#config/ally';
import { DEPARTURE_REASONS } from '#identity/domain/departure_reason';
import { AccountDetailsQuery } from '#identity/queries/account_details_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AccountConnectionController {
	constructor(
		private readonly menu: AccountMenu,
		private readonly accountDetails: AccountDetailsQuery,
	) {}

	async render(ctx: HttpContext) {
		const [menu, account] = await Promise.all([
			this.menu.execute(ctx),
			this.accountDetails.execute(ctx.auth.getUserOrFail()),
		]);

		return ctx.inertia.render('account/connection', {
			menu,
			account: AccountDetailsTransformer.transform(account),
			canSignInWithGoogle: isGoogleSignInEnabled,
			departureReasons: [...DEPARTURE_REASONS],
		});
	}
}
