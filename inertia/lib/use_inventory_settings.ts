import { useRouter } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { type InventorySettings } from '~/lib/shopping_types';
import { useHousehold } from '~/lib/use_household';

export function useInventorySettings() {
	const { inventorySettings } = usePage().props;

	if (!inventorySettings) {
		throw new Error('This page did not go through the household middleware');
	}

	return inventorySettings;
}

export function useUpdateInventorySettings() {
	const household = useHousehold();
	const settings = useInventorySettings();
	const router = useRouter();

	return (changes: Partial<InventorySettings>) =>
		router.visit(
			{ route: 'inventory.settings.update', routeParams: { household: household.id } },
			{
				data: changes,
				preserveScroll: true,
				preserveState: true,
				optimistic: () => ({ inventorySettings: { ...settings, ...changes } }),
			},
		);
}
