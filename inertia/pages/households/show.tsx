import { useRouter } from '@adonisjs/inertia/react';
import { Head, usePage } from '@inertiajs/react';
import { type Data } from '@generated/data';
import { client } from '~/client';
import { ExpiryWarningSettings } from '~/components/expiry_warning_settings';
import { HouseholdMembers } from '~/components/household_members';
import { LeaveHousehold } from '~/components/leave_household';
import { Page, PageHeader } from '~/components/page';
import { RenameHouseholdDialog } from '~/components/rename_household_dialog';
import { SettingsCard, SettingsLinkRow, SettingsRow, SettingsSection } from '~/components/settings';
import { SpendingSettings } from '~/components/spending_settings';
import { Switch } from '~/components/ui/switch';
import { type InventorySettings } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	details: Data.Households.HouseholdDetails;
	canManage: boolean;
	expiryWarnings: Data.Inventory.ExpiryWarning[];
	currencies: InventorySettings['currency'][];
	isFollowed: boolean;
	hasCookingAlerts: boolean;
	invitationLink?: string;
}>;

function FollowSwitch({ details, isFollowed }: { details: Data.Households.HouseholdDetails; isFollowed: boolean }) {
	const t = useTranslate();
	const router = useRouter();

	return (
		<SettingsRow label={<label htmlFor="household-alerts">{t('households.alerts_switch')}</label>}>
			<Switch
				id="household-alerts"
				checked={isFollowed}
				onCheckedChange={(checked) =>
					router.visit(
						{
							route: 'account.notifications.households.update',
							routeParams: { household: details.id },
						},
						{
							preserveScroll: true,
							preserveState: true,
							data: { isFollowed: checked },
							optimistic: () => ({ isFollowed: checked }),
						},
					)
				}
			/>
		</SettingsRow>
	);
}

function ExpirySwitch() {
	const t = useTranslate();
	const household = useHousehold();
	const settings = useInventorySettings();
	const router = useRouter();

	return (
		<SettingsRow label={<label htmlFor="expiry-tracked">{t('households.track_expiry')}</label>}>
			<Switch
				id="expiry-tracked"
				checked={settings.tracksExpiry}
				disabled={!settings.canManage}
				onCheckedChange={(tracksExpiry) =>
					router.visit(
						{ route: 'inventory.settings.update', routeParams: { household: household.id } },
						{
							data: { tracksExpiry },
							preserveScroll: true,
							preserveState: true,
							optimistic: () => ({ inventorySettings: { ...settings, tracksExpiry } }),
						},
					)
				}
			/>
		</SettingsRow>
	);
}

export default function ShowHousehold({
	details,
	canManage,
	expiryWarnings,
	currencies,
	isFollowed,
	hasCookingAlerts,
	invitationLink,
}: PageProps) {
	const t = useTranslate();
	const settings = useInventorySettings();
	const { households = [] } = usePage().props;
	const canReceiveAlerts = settings.tracksExpiry || (hasCookingAlerts && details.members.length > 1);

	return (
		<>
			<Head title={details.name} />
			<Page>
				<PageHeader
					title={details.name}
					titleAction={canManage && <RenameHouseholdDialog details={details} />}
					meta={t('households.members.count', { count: details.members.length })}
				/>
				<div className="flex flex-col gap-10">
					{!details.hasCreator && (
						<div className="relative max-w-140 pinned bg-muted px-5.5 pt-6 pb-5">
							<span
								aria-hidden
								data-swatch="neutral"
								className="absolute -top-2.25 left-1/2 size-5 -translate-x-1/2 magnet"
							/>
							<p className="text-base leading-snug font-semibold">{t('households.nobody.title')}</p>
							<p className="mt-0.5 text-sm text-muted-foreground">{t('households.nobody.text')}</p>
						</div>
					)}
					<SettingsSection id="members" title={t('households.members.title')}>
						<HouseholdMembers details={details} canManage={canManage} invitationLink={invitationLink} />
					</SettingsSection>
					<div className="grid items-start gap-x-8 gap-y-10 lg:grid-cols-2">
						<SettingsSection id="alerts" title={t('households.alerts')}>
							<SettingsCard>
								<ExpirySwitch />
								{settings.tracksExpiry && <ExpiryWarningSettings warnings={expiryWarnings} isReadOnly={!canManage} />}
								{households.length > 1 && canReceiveAlerts && (
									<FollowSwitch details={details} isFollowed={isFollowed} />
								)}
							</SettingsCard>
						</SettingsSection>
						<SettingsSection id="spending" title={t('spending.settings')}>
							<SpendingSettings currencies={currencies} />
						</SettingsSection>
						<SettingsSection id="for-me" title={t('households.for_me')}>
							<SettingsCard>
								<SettingsLinkRow
									href={`${client.urlFor('account.show')}#notifications`}
									label={t('households.mail_and_devices')}
									value={t('households.in_account')}
								/>
							</SettingsCard>
						</SettingsSection>
					</div>
					{!canManage && <LeaveHousehold details={details} />}
				</div>
			</Page>
		</>
	);
}
