import { Form } from '@adonisjs/inertia/react';
import { Head, usePage } from '@inertiajs/react';
import { LogOutIcon } from 'lucide-react';
import { type Data } from '@generated/data';
import { client } from '~/client';
import { AccountAssistants } from '~/components/account_assistants';
import { AccountConnection } from '~/components/account_connection';
import { AccountNotifications } from '~/components/account_notifications';
import { AccountProfile } from '~/components/account_profile';
import { DeleteAccount } from '~/components/delete_account';
import { Page, PageHeader } from '~/components/page';
import { ReceivedInvitations } from '~/components/received_invitations';
import { SettingsCard, SettingsLinkRow, SettingsSection } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { usePushSubscription } from '~/lib/use_push_subscription';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	account: Data.Identity.AccountDetails;
	oauthConnections: Data.Identity.OauthConnection[];
	notifications: Data.Notifications.NotificationSettings;
	pushDevices: Data.Notifications.PushDevice[];
	isSharingKitchen: boolean;
	vapidPublicKey: string | null;
	mcpUrl: string;
	canSignInWithGoogle: boolean;
	departureReasons: string[];
}>;

export default function ShowAccount({
	account,
	oauthConnections,
	notifications,
	pushDevices,
	isSharingKitchen,
	vapidPublicKey,
	mcpUrl,
	canSignInWithGoogle,
	departureReasons,
}: PageProps) {
	const { household, invitations = [] } = usePage().props;
	const push = usePushSubscription();

	return (
		<>
			<Head title="Mon compte" />
			<Page>
				<PageHeader
					title="Compte"
					actions={
						<Form route="session.destroy">
							{push.endpoint && <input type="hidden" name="device" value={push.endpoint} />}
							<Button type="submit" variant="outline" size="lg">
								<LogOutIcon data-icon="inline-start" />
								Se déconnecter
							</Button>
						</Form>
					}
				/>
				<div className="flex flex-col gap-10">
					{invitations.length > 0 && <ReceivedInvitations invitations={invitations} />}
					<div className="grid items-start gap-x-8 gap-y-10 lg:grid-cols-2">
						<div className="flex min-w-0 flex-col gap-10">
							<SettingsSection id="profile" title="Profil">
								<AccountProfile account={account} />
							</SettingsSection>
							<SettingsSection id="connection" title="Connexion">
								<AccountConnection account={account} canSignInWithGoogle={canSignInWithGoogle} />
							</SettingsSection>
							<SettingsSection id="assistants" title="Assistants">
								<AccountAssistants oauthConnections={oauthConnections} mcpUrl={mcpUrl} />
							</SettingsSection>
						</div>
						<SettingsSection id="notifications" title="Notifications">
							<AccountNotifications
								push={push}
								notifications={notifications}
								pushDevices={pushDevices}
								vapidPublicKey={vapidPublicKey}
								isSharingKitchen={isSharingKitchen}
							/>
							{household && (
								<SettingsCard>
									<SettingsLinkRow
										href={client.urlFor('households.show', { household: household.id })}
										label="Délais avant la date"
										value="Sur la page du foyer"
									/>
								</SettingsCard>
							)}
						</SettingsSection>
					</div>
					<DeleteAccount account={account} departureReasons={departureReasons} />
				</div>
			</Page>
		</>
	);
}
