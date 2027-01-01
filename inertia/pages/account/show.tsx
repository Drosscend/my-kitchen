import { Form, useRouter } from '@adonisjs/inertia/react';
import { Head, usePage } from '@inertiajs/react';
import { LogOutIcon } from 'lucide-react';
import { type Data } from '@generated/data';
import { client } from '~/client';
import { AccountAssistants } from '~/components/account_assistants';
import { AccountConnection } from '~/components/account_connection';
import { AccountDevices } from '~/components/account_devices';
import { AccountNotifications } from '~/components/account_notifications';
import { AccountProfile } from '~/components/account_profile';
import { DeleteAccount } from '~/components/delete_account';
import { Page, PageHeader } from '~/components/page';
import { SettingsCard, SettingsLinkRow, SettingsRow, SettingsSection } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';
import { usePushSubscription } from '~/lib/use_push_subscription';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	account: Data.Identity.AccountDetails;
	oauthConnections: Data.Identity.OauthConnection[];
	notifications: Data.Notifications.NotificationSettings;
	devices: Data.Notifications.Device[];
	isSharingKitchen: boolean;
	/**
	 * Null when no receipt can be read.
	 */
	receiptUsage: { count: number; limit: number } | null;
	vapidPublicKey: string | null;
	mcpUrl: string;
	canSignInWithGoogle: boolean;
	departureReasons: string[];
}>;

export default function ShowAccount({
	account,
	oauthConnections,
	notifications,
	devices,
	isSharingKitchen,
	receiptUsage,
	vapidPublicKey,
	mcpUrl,
	canSignInWithGoogle,
	departureReasons,
}: PageProps) {
	const t = useTranslate();
	const { household } = usePage().props;
	const router = useRouter();
	const push = usePushSubscription();

	async function notifyThisDevice(publicKey: string) {
		const subscription = await push.subscribe(publicKey);

		if (subscription) {
			router.visit(
				{ route: 'account.push_devices.store' },
				{ preserveScroll: true, preserveState: true, data: subscription },
			);
		}
	}

	const onNotifyThisDevice = vapidPublicKey ? () => void notifyThisDevice(vapidPublicKey) : null;

	return (
		<>
			<Head title={t('account.title')} />
			<Page>
				<PageHeader
					title={t('account.title')}
					actions={
						<Form route="session.destroy">
							<Button type="submit" variant="outline">
								<LogOutIcon data-icon="inline-start" />
								{t('common.sign_out')}
							</Button>
						</Form>
					}
				/>
				<div className="flex flex-col gap-10">
					<div className="grid items-start gap-x-8 gap-y-10 lg:grid-cols-2">
						<div className="flex min-w-0 flex-col gap-10">
							<SettingsSection id="profile" title={t('account.profile')}>
								<AccountProfile account={account} />
							</SettingsSection>
							<SettingsSection id="connection" title={t('account.sign_in')}>
								<AccountConnection account={account} canSignInWithGoogle={canSignInWithGoogle} />
							</SettingsSection>
							<SettingsSection id="assistants" title={t('account.assistants.title')}>
								<AccountAssistants oauthConnections={oauthConnections} mcpUrl={mcpUrl} />
							</SettingsSection>
							{receiptUsage && (
								<SettingsSection id="receipts" title={t('receipts.title')}>
									<SettingsCard>
										<SettingsRow label={t('receipts.scanned_this_month')}>
											<span className="text-base font-bold tabular-nums">
												{t('receipts.usage', { ...receiptUsage })}
											</span>
										</SettingsRow>
									</SettingsCard>
								</SettingsSection>
							)}
						</div>
						<div className="flex min-w-0 flex-col gap-10">
							<SettingsSection id="devices" title={t('account.devices.title')}>
								<AccountDevices devices={devices} push={push} onNotifyThisDevice={onNotifyThisDevice} />
							</SettingsSection>
							<SettingsSection id="notifications" title={t('account.notifications.title')}>
								<AccountNotifications
									push={push}
									notifications={notifications}
									devices={devices}
									onNotifyThisDevice={onNotifyThisDevice}
									isSharingKitchen={isSharingKitchen}
								/>
								{household && (
									<SettingsCard>
										<SettingsLinkRow
											href={client.urlFor('households.show', { household: household.id })}
											label={t('households.warnings.title')}
											value={t('account.on_household_page')}
										/>
									</SettingsCard>
								)}
							</SettingsSection>
						</div>
					</div>
					<DeleteAccount account={account} departureReasons={departureReasons} />
				</div>
			</Page>
		</>
	);
}
