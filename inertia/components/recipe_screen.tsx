import { usePage } from '@inertiajs/react';
import { cn } from 'cn';
import { useTranslate } from '~/lib/translate';

export function RecipeScreen({ className }: { className?: string }) {
	const t = useTranslate();
	const { locale } = usePage().props;

	return (
		<div
			className={cn('rounded-2xl border bg-card p-2 shadow-[0_30px_50px_-24px_rgb(41_35_30/0.45)] sm:p-3', className)}
		>
			<img
				src={`/landing/${locale}/recipe-desktop.webp`}
				width={2560}
				height={1850}
				loading="lazy"
				alt={t('recipe_screen.alt')}
				className="w-full rounded-lg border"
			/>
		</div>
	);
}
