import { cn } from 'cn';
import { type ComponentProps } from 'react';
import { CategoryMark } from '~/components/category_mark';
import { ExpiryStamp } from '~/components/expiry_stamp';
import { CATEGORY_SWATCHES, type Ingredient } from '~/lib/catalog';

type NoteIngredient = Pick<Ingredient, 'name' | 'category' | 'expiryStatus' | 'expiresOn' | 'daysLeft'>;

interface StickyNoteProps extends ComponentProps<'li'> {
	ingredient: NoteIngredient;
	amount: string;
}

export function StickyNote({ ingredient, amount, className, children, ...props }: StickyNoteProps) {
	return (
		<li
			{...props}
			data-status={ingredient.expiryStatus}
			data-swatch={CATEGORY_SWATCHES[ingredient.category]}
			className={cn(
				'relative flex min-h-27 flex-col gap-2.5 pinned bg-card px-3 pt-4 pb-3 text-left after:absolute after:right-0 after:bottom-0 after:size-4.5 after:rounded-br-[12px] after:bg-linear-135 after:from-transparent after:from-50% after:to-[rgb(74_55_40/0.1)] after:to-50% sm:px-3.5 sm:pt-4.5 data-[status=expired]:bg-note-expired data-[status=soon]:bg-note-soon',
				className,
			)}
		>
			<span aria-hidden className="absolute -top-2.25 left-1/2 size-5 -translate-x-1/2 magnet" />
			<span className="flex items-start justify-between gap-1">
				<span className="line-clamp-2 min-w-0 text-base leading-tight font-bold wrap-break-word hyphens-auto font-stretch-88% sm:text-lg sm:font-stretch-100%">
					{ingredient.name}
				</span>
				<CategoryMark category={ingredient.category} className="-mt-1 size-9" />
			</span>
			<span className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1">
				{ingredient.expiresOn && (
					<ExpiryStamp {...ingredient} className="-rotate-4 bg-transparent sm:h-6.5 sm:text-sm" />
				)}
				<span className="ml-auto text-sm whitespace-nowrap text-muted-foreground tabular-nums">{amount}</span>
			</span>
			{children}
		</li>
	);
}
