import { usePage } from '@inertiajs/react';
import { BellIcon, CalendarDaysIcon, ReceiptEuroIcon, UsersRoundIcon } from 'lucide-react';
import { type Data } from '@generated/data';
import { client } from '~/client';
import { Avatar } from '~/components/avatar';
import { LeaveHousehold } from '~/components/leave_household';
import { SettingsCard } from '~/components/settings';
import { SettingsMenuIcon, SettingsMenuLink } from '~/components/settings_menu';
import { useTranslate } from '~/lib/translate';
import { useInventorySettings } from '~/lib/use_inventory_settings';

const SHOWN_MEMBERS = 3;

export function HouseholdSettingsMenu({ overview }: { overview: Data.Households.HouseholdOverview }) {
	const t = useTranslate();
	const { members, invitations } = overview;
	const { component, props } = usePage();
	const settings = useInventorySettings();
	const routeParams = { household: overview.id };
	const canMute = (props.households ?? []).length > 1 && (settings.tracksExpiry || members.length > 1);

	return (
		<>
			<nav aria-label={overview.name} className="flex flex-col gap-3.5">
				<SettingsCard>
					<SettingsMenuLink
						href={client.urlFor('households.members.show', routeParams)}
						isCurrent={component === 'households/members' || component === 'households/show'}
						icon={<SettingsMenuIcon icon={UsersRoundIcon} swatch="mustard" />}
						label={t('households.members.title')}
						value={t('households.menu.members', {
							members: members.length,
							invitations: invitations.length,
						})}
					>
						<span className="flex shrink-0 -space-x-2">
							{members.slice(0, SHOWN_MEMBERS).map((member) => (
								<Avatar key={member.id} name={member.avatar} className="size-8.5 ring-2 ring-card" />
							))}
						</span>
					</SettingsMenuLink>
				</SettingsCard>
				<SettingsCard>
					<SettingsMenuLink
						href={client.urlFor('households.dates.show', routeParams)}
						isCurrent={component === 'households/dates'}
						icon={<SettingsMenuIcon icon={CalendarDaysIcon} swatch="tomato" />}
						label={t('households.dates')}
						value={settings.tracksExpiry ? t('households.menu.dates_on') : t('households.menu.dates_off')}
					/>
					<SettingsMenuLink
						href={client.urlFor('households.prices.show', routeParams)}
						isCurrent={component === 'households/prices'}
						icon={<SettingsMenuIcon icon={ReceiptEuroIcon} swatch="cornflower" />}
						label={t('spending.settings')}
						value={settings.tracksPrices ? t('households.menu.prices_on') : t('households.menu.prices_off')}
					/>
				</SettingsCard>
				<SettingsCard>
					{canMute ? (
						<SettingsMenuLink
							href={client.urlFor('households.notifications.show', routeParams)}
							isCurrent={component === 'households/notifications'}
							icon={<SettingsMenuIcon icon={BellIcon} swatch="sage" />}
							label={t('households.my_notifications')}
							value={
								overview.isFollowed ? t('households.menu.notifications_on') : t('households.menu.notifications_off')
							}
						/>
					) : (
						<SettingsMenuLink
							href={client.urlFor('account.notifications.show')}
							icon={<SettingsMenuIcon icon={BellIcon} swatch="sage" />}
							label={t('households.my_notifications')}
							value={t('households.in_account')}
						/>
					)}
				</SettingsCard>
			</nav>
			{!overview.canManage && <LeaveHousehold household={overview} />}
		</>
	);
}
