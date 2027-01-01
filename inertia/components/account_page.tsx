import { type ReactNode } from 'react';
import { type Data } from '@generated/data';
import { client } from '~/client';
import { AccountMenu } from '~/components/account_menu';
import { SettingsPage } from '~/components/settings_page';
import { SignOutButton } from '~/components/sign_out_button';
import { useTranslate } from '~/lib/translate';

interface AccountPageProps {
	menu: Data.Identity.AccountMenu;
	title: string;
	isMenuOpen?: boolean;
	children: ReactNode;
}

export function AccountPage({ menu, ...section }: AccountPageProps) {
	const t = useTranslate();

	return (
		<SettingsPage
			heading={{ title: t('account.title'), actions: <SignOutButton /> }}
			menu={<AccountMenu {...menu} />}
			menuHref={client.urlFor('account.show')}
			{...section}
		/>
	);
}
