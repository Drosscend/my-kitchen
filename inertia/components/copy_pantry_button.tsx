import { useHttp } from '@adonisjs/inertia/react';
import { CopyButton } from '~/components/copy_button';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

export function CopyPantryButton({ disabled }: { disabled: boolean }) {
	const t = useTranslate();
	const household = useHousehold();
	const pantry = useHttp({ route: 'inventory.markdown', routeParams: { household: household.id } });

	return (
		<CopyButton
			text={() => pantry.submit().then(({ markdown }) => markdown)}
			label={t('inventory.copy')}
			size="lg"
			disabled={disabled}
			className="max-md:hidden"
		/>
	);
}
