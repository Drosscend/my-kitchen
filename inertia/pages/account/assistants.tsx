import { type Data } from '@generated/data';
import { AccountAssistants } from '~/components/account_assistants';
import { AccountPage } from '~/components/account_page';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	menu: Data.Identity.AccountMenu;
	oauthConnections: Data.Identity.OauthConnection[];
	mcpUrl: string;
}>;

export default function AccountAssistantsPage({ menu, oauthConnections, mcpUrl }: PageProps) {
	const t = useTranslate();

	return (
		<AccountPage menu={menu} title={t('account.assistants.title')}>
			<AccountAssistants oauthConnections={oauthConnections} mcpUrl={mcpUrl} />
		</AccountPage>
	);
}
