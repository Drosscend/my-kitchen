import { useRouter } from '@adonisjs/inertia/react';
import { LogOutIcon } from 'lucide-react';
import { type Data } from '@generated/data';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { SettingsCard, SettingsRow } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';

export function LeaveHousehold({ household }: { household: Data.Households.HouseholdOverview }) {
	const t = useTranslate();
	const router = useRouter();
	const isLastMember = household.members.length === 1;

	return (
		<SettingsCard destructive>
			<SettingsRow label={t('households.leave.action')}>
				<ConfirmDeleteDialog
					title={t('households.leave.title', { household: household.name })}
					description={isLastMember ? t('households.leave.last_member_confirm') : t('households.leave.confirm')}
					confirmLabel={t('households.leave.action')}
					onConfirm={() =>
						router.delete({
							route: 'households.membership.destroy',
							routeParams: { household: household.id },
						})
					}
					trigger={
						<Button variant="destructive" aria-label={t('households.leave.action')}>
							<LogOutIcon data-icon="inline-start" />
							{t('households.leave.short')}
						</Button>
					}
				/>
			</SettingsRow>
		</SettingsCard>
	);
}
