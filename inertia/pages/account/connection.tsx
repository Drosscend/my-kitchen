import { type Data } from '@generated/data';
import { AccountConnection } from '~/components/account_connection';
import { AccountPage } from '~/components/account_page';
import { DeleteAccount } from '~/components/delete_account';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	menu: Data.Identity.AccountMenu;
	account: Data.Identity.AccountDetails;
	canSignInWithGoogle: boolean;
	departureReasons: string[];
}>;

export default function AccountConnectionPage({ menu, account, canSignInWithGoogle, departureReasons }: PageProps) {
	const t = useTranslate();

	return (
		<AccountPage menu={menu} title={t('account.sign_in')}>
			<AccountConnection account={account} canSignInWithGoogle={canSignInWithGoogle} />
			<DeleteAccount account={account} departureReasons={departureReasons} />
		</AccountPage>
	);
}
