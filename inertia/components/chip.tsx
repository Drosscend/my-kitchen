import { cn } from 'cn';
import { type ComponentProps } from 'react';
import { Toggle } from '~/components/ui/toggle';

/**
 * A choice among others, alone or in a `ToggleGroup`.
 */
export function Chip({ className, ...props }: ComponentProps<typeof Toggle>) {
	return (
		<Toggle
			variant="outline"
			size="lg"
			className={cn(
				'shrink-0 rounded-full bg-card px-3.5 font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary/90 aria-pressed:hover:text-primary-foreground',
				className,
			)}
			{...props}
		/>
	);
}
