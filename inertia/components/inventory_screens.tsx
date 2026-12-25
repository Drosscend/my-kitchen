import { usePage } from '@inertiajs/react';
import { useTranslate } from '~/lib/translate';

export function InventoryScreens() {
	const t = useTranslate();
	const { locale } = usePage().props;

	return (
		<div className="relative pb-10">
			<img
				src={`/landing/${locale}/inventory-desktop.webp`}
				width={2560}
				height={1640}
				loading="lazy"
				alt={t('inventory_screens.computer')}
				className="w-full rounded-xl paper-stack"
			/>
			<img
				src={`/landing/${locale}/inventory-mobile.webp`}
				width={780}
				height={1688}
				loading="lazy"
				alt={t('inventory_screens.phone')}
				className="absolute right-[-0.5rem] bottom-0 w-[32%] max-w-52 phone-frame"
			/>
		</div>
	);
}
