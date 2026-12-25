import { useRouter } from '@adonisjs/inertia/react';
import { Head, usePage } from '@inertiajs/react';
import { plural } from '#core/text';
import { type Data } from '@generated/data';
import { client } from '~/client';
import { ExpiryWarningSettings } from '~/components/expiry_warning_settings';
import { HouseholdMembers } from '~/components/household_members';
import { LeaveHousehold } from '~/components/leave_household';
import { Page, PageHeader } from '~/components/page';
import { RenameHouseholdDialog } from '~/components/rename_household_dialog';
import { SettingsCard, SettingsLinkRow, SettingsRow, SettingsSection } from '~/components/settings';
import { Switch } from '~/components/ui/switch';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	details: Data.Households.HouseholdDetails;
	canManage: boolean;
	expiryWarnings: Data.Inventory.ExpiryWarning[];
	isFollowed: boolean;
	invitationLink?: string;
}>;

function FollowSwitch({ details, isFollowed }: { details: Data.Households.HouseholdDetails; isFollowed: boolean }) {
	const router = useRouter();

	return (
		<SettingsRow label={<label htmlFor="household-alerts">Alertes de ce foyer</label>}>
			<Switch
				id="household-alerts"
				checked={isFollowed}
				onCheckedChange={(checked) =>
					router.visit(
						{
							route: 'account.notifications.households.update',
							routeParams: { household: details.id },
						},
						{ preserveScroll: true, preserveState: true, data: { isFollowed: checked } },
					)
				}
			/>
		</SettingsRow>
	);
}

export default function ShowHousehold({ details, canManage, expiryWarnings, isFollowed, invitationLink }: PageProps) {
	const { households = [] } = usePage().props;

	return (
		<>
			<Head title={details.name} />
			<Page>
				<PageHeader
					title={details.name}
					titleAction={canManage && <RenameHouseholdDialog details={details} />}
					meta={plural(details.members.length, 'membre')}
				/>
				<div className="flex flex-col gap-10">
					{!details.hasCreator && (
						<div className="relative max-w-140 rounded-[3px_3px_10px_3px] bg-muted px-5.5 pt-6 pb-5 shadow-[0_10px_18px_-12px_rgb(41_35_30/0.75)]">
							<span
								aria-hidden
								data-swatch="neutral"
								className="absolute -top-2.25 left-1/2 size-5 -translate-x-1/2 magnet"
							/>
							<p className="text-[15px] leading-snug font-semibold">Plus personne ne gère ce foyer</p>
							<p className="mt-0.5 text-sm text-muted-foreground">
								Son créateur a supprimé son compte : personne ne peut inviter ni changer les délais.
							</p>
						</div>
					)}
					<SettingsSection id="members" title="Membres">
						<HouseholdMembers details={details} canManage={canManage} invitationLink={invitationLink} />
					</SettingsSection>
					<div className="grid items-start gap-x-8 gap-y-10 lg:grid-cols-2">
						<SettingsSection id="alerts" title="Alertes">
							<SettingsCard>
								<ExpiryWarningSettings warnings={expiryWarnings} isReadOnly={!canManage} />
								{households.length > 1 && <FollowSwitch details={details} isFollowed={isFollowed} />}
							</SettingsCard>
						</SettingsSection>
						<SettingsSection id="for-me" title="Pour moi">
							<SettingsCard>
								<SettingsLinkRow
									href={`${client.urlFor('account.show')}#notifications`}
									label="E-mail et appareils"
									value="Dans Compte"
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
