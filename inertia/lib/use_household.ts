import { usePage } from '@inertiajs/react';

export function useHousehold() {
	const { household } = usePage().props;

	if (!household) {
		throw new Error('This page did not go through the household middleware');
	}

	return household;
}
