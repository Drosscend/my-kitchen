import { cn } from 'cn';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { CategoryMark } from '~/components/category_mark';
import { FLIGHT_SECONDS } from '~/lib/motion';
import { type ShoppingItem } from '~/lib/shopping_types';

const SHOWN_PRODUCTS = 4;

interface BasketDrawingProps {
	items: ShoppingItem[];
	className?: string;
}

export function BasketDrawing({ items, className }: BasketDrawingProps) {
	return (
		<span
			aria-hidden
			data-landing="basket"
			className={cn('relative size-14.5 shrink-0 text-foreground [&_svg]:absolute', className)}
		>
			<svg
				viewBox="0 0 58 58"
				fill="none"
				stroke="currentColor"
				strokeWidth={3}
				strokeLinecap="round"
				className="inset-0"
			>
				<path d="M12 26C12 4 46 4 46 26" />
			</svg>
			<AnimatePresence initial={false}>
				{items.slice(0, SHOWN_PRODUCTS).map((item) => (
					<m.span
						key={item.id}
						initial={{ opacity: 0, y: -12 }}
						animate={{ opacity: 1, y: 0, transition: { delay: FLIGHT_SECONDS, duration: 0.15 } }}
						exit={{ opacity: 0, y: -12 }}
						className="absolute top-2 left-1.5 size-6.5 nth-[2n]:left-6.5 nth-[2n]:rotate-12 nth-[2n+1]:-rotate-12 nth-[n+4]:top-0.5 nth-[n+4]:ml-1.5"
					>
						<CategoryMark category={item.category} className="size-full" />
					</m.span>
				))}
			</AnimatePresence>
			<svg
				viewBox="0 0 58 58"
				fill="none"
				stroke="currentColor"
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
				className="inset-0"
			>
				<path d="M6 27H52L47 50A4 4 0 0 1 43 53H15A4 4 0 0 1 11 50Z" fill="#d3ab73" />
				<path d="M4 24H54V30H4Z" fill="#b98e56" />
				<path d="M9 38H49M11 46H47M20 30 22 53M29 30V53M38 30 36 53" strokeWidth={1.2} opacity={0.55} />
			</svg>
		</span>
	);
}
