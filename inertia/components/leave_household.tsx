import { useRouter } from '@adonisjs/inertia/react';
import { LogOutIcon } from 'lucide-react';
import { type Data } from '@generated/data';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { SettingsCard, SettingsRow } from '~/components/settings';
import { Button } from '~/components/ui/button';

export function LeaveHousehold({ details }: { details: Data.Households.HouseholdDetails }) {
	const router = useRouter();
	const isLastMember = details.members.length === 1;

	return (
		<SettingsCard destructive>
			<SettingsRow
				label="Quitter le foyer"
				value={
					isLastMember
						? 'Tu es le dernier membre : le foyer sera supprimé.'
						: "Tu n'auras plus accès à son garde-manger, sa liste de courses ni ses recettes."
				}
			>
				<ConfirmDeleteDialog
					title={`Quitter ${details.name} ?`}
					description={
						isLastMember
							? 'Tu es le dernier membre : le foyer est supprimé avec son garde-manger, sa liste de courses et ses recettes.'
							: "Tu n'auras plus accès à son garde-manger, sa liste de courses ni ses recettes. Ce que tu y as ajouté reste au foyer. Pour revenir, il faudra une nouvelle invitation."
					}
					confirmLabel="Quitter le foyer"
					onConfirm={() =>
						router.delete({
							route: 'households.membership.destroy',
							routeParams: { household: details.id },
						})
					}
					trigger={
						<Button variant="destructive">
							<LogOutIcon data-icon="inline-start" />
							Quitter le foyer
						</Button>
					}
				/>
			</SettingsRow>
		</SettingsCard>
	);
}
