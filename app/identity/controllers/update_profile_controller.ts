import { inject } from '@adonisjs/core';
import { AccountMenu } from '#app/identity/account_menu';
import AccountDetailsTransformer from '#app/identity/transformers/account_details_transformer';
import { refusalText } from '#app/shared/refusals';
import { setRequestLocale } from '#app/shared/request_locale';
import { localeOf } from '#core/domain/locale';
import { UpdateProfile } from '#identity/actions/update_profile';
import { AccountDetailsQuery } from '#identity/queries/account_details_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateProfileController {
	static readonly validator = UpdateProfile.validator;

	constructor(
		private readonly menu: AccountMenu,
		private readonly accountDetails: AccountDetailsQuery,
		private readonly updateProfile: UpdateProfile,
	) {}

	async render(ctx: HttpContext) {
		const [menu, account] = await Promise.all([
			this.menu.execute(ctx),
			this.accountDetails.execute(ctx.auth.getUserOrFail()),
		]);

		return ctx.inertia.render('account/profile', { menu, account: AccountDetailsTransformer.transform(account) });
	}

	async execute(ctx: HttpContext) {
		const { request, response, auth, session } = ctx;
		const result = await this.updateProfile.execute(auth.getUserOrFail(), request.only(['name', 'locale', 'timeZone']));

		if (!result.ok) {
			session.flashInputErrors({ name: refusalText(ctx.i18n, result.error) });

			return response.redirect().back();
		}

		setRequestLocale(ctx, localeOf(request.input('locale')));
		session.flash('success', ctx.i18n.t('notices.profile_saved'));

		return response.redirect().toRoute('account.profile.show');
	}
}
