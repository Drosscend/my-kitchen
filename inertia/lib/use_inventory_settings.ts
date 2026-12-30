import { usePage } from '@inertiajs/react';

export function useInventorySettings() {
	const { inventorySettings } = usePage().props;

	if (!inventorySettings) {
		throw new Error('This page did not go through the household middleware');
	}

	return inventorySettings;
}
