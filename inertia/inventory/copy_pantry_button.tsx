import { useHttp } from '@adonisjs/inertia/react';
import { CopyButton } from '~/components/copy_button';
import { useHousehold } from '~/households/use_household';

export function CopyPantryButton({ disabled }: { disabled: boolean }) {
	const household = useHousehold();
	const pantry = useHttp({ route: 'inventory.markdown', routeParams: { household: household.id } });

	return (
		<CopyButton
			text={() => pantry.submit().then(({ markdown }) => markdown)}
			label="Copier mon garde-manger"
			size="lg"
			disabled={disabled}
			className="max-md:hidden"
		/>
	);
}
