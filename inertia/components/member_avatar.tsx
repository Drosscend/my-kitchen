import { cn } from 'cn';

const SWATCHES = ['mustard', 'sage', 'cornflower', 'tomato', 'cinnamon'] as const;

/**
 * The rank of a member gives the colour, so the same person looks the same wherever the household is listed.
 */
export function MemberAvatar({ name, rank, className }: { name: string; rank: number; className?: string }) {
	return (
		<span
			aria-hidden
			data-swatch={SWATCHES[rank % SWATCHES.length]}
			className={cn('grid shrink-0 place-items-center magnet font-extrabold', className)}
		>
			{name.charAt(0).toUpperCase()}
		</span>
	);
}
