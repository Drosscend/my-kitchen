import { useRouter } from '@adonisjs/inertia/react';
import { type Data } from '@generated/data';
import { client } from '~/client';
import { SettingsCard, SettingsLinkRow, SettingsRow } from '~/components/settings';
import { Switch } from '~/components/ui/switch';
import { useTranslate } from '~/lib/translate';

export function FollowHousehold({ household }: { household: Data.Households.HouseholdOverview }) {
	const t = useTranslate();
	const router = useRouter();

	return (
		<SettingsCard>
			<SettingsRow label={<label htmlFor="household-alerts">{t('households.alerts_switch')}</label>}>
				<Switch
					id="household-alerts"
					checked={household.isFollowed}
					onCheckedChange={(checked) =>
						router.visit(
							{
								route: 'account.notifications.households.update',
								routeParams: { household: household.id },
							},
							{
								preserveScroll: true,
								preserveState: true,
								data: { isFollowed: checked },
								optimistic: () => ({ overview: { ...household, isFollowed: checked } }),
							},
						)
					}
				/>
			</SettingsRow>
			<SettingsLinkRow
				href={client.urlFor('account.notifications.show')}
				label={t('households.mail_and_devices')}
				value={t('households.in_account')}
			/>
		</SettingsCard>
	);
}
