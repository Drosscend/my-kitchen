import { type Data } from '@generated/data';
import { AccountPage } from '~/components/account_page';
import { AccountProfile } from '~/components/account_profile';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	menu: Data.Identity.AccountMenu;
	account: Data.Identity.AccountDetails;
}>;

export default function AccountProfilePage({ menu, account }: PageProps) {
	const t = useTranslate();

	return (
		<AccountPage menu={menu} title={t('account.profile')}>
			<AccountProfile account={account} />
		</AccountPage>
	);
}
