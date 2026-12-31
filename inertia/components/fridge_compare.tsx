import { usePage } from '@inertiajs/react';
import { ChevronsLeftRightIcon } from 'lucide-react';
import { type ComponentProps, useState } from 'react';
import { RichText } from '~/components/rich_text';
import { type Ingredient } from '~/lib/catalog';
import { dateIn, expiryLabel } from '~/lib/expiry';
import { useTranslate } from '~/lib/translate';

declare module 'react' {
	interface CSSProperties {
		'--cut'?: string;
	}
}

/** Where the arrows of `public/landing/fridge.svg` start. */
const notes: (Pick<Ingredient, 'expiryStatus' | 'daysLeft'> & {
	product: string;
	side: 'left' | 'right';
	top: string;
	rotate: string;
})[] = [
	{ product: 'strawberries', expiryStatus: 'expired', daysLeft: -1, side: 'left', top: '32%', rotate: '-3deg' },
	{ product: 'spinach', expiryStatus: 'soon', daysLeft: 0, side: 'right', top: '28%', rotate: '2deg' },
	{ product: 'cream', expiryStatus: 'soon', daysLeft: 1, side: 'left', top: '51.5%', rotate: '2deg' },
	{ product: 'aubergine', expiryStatus: 'soon', daysLeft: 2, side: 'right', top: '49.5%', rotate: '-2deg' },
	{ product: 'yogurts', expiryStatus: 'soon', daysLeft: 3, side: 'left', top: '71%', rotate: '-2deg' },
	{ product: 'mozzarella', expiryStatus: 'none', daysLeft: 5, side: 'right', top: '69.5%', rotate: '3deg' },
];

function Note({ side, ...props }: ComponentProps<'li'> & { side: 'left' | 'right' }) {
	return (
		<li
			{...props}
			data-side={side}
			className="absolute w-[21%] -translate-y-1/2 wrap-break-word hyphens-auto data-[side=left]:left-[3.5%] data-[side=right]:left-[76.5%]"
		/>
	);
}

export function FridgeCompare() {
	const t = useTranslate();
	const { locale, today } = usePage().props;
	const [cut, setCut] = useState(50);
	const [moved, setMoved] = useState(false);
	const [glide, setGlide] = useState(false);

	function show(value: number, animate: boolean) {
		setMoved(true);
		setGlide(animate);
		setCut(value);
	}

	function toggleSide(target: number) {
		show(cut === target ? 50 : target, true);
	}

	return (
		<figure className="mx-auto grid w-full max-w-xl gap-4.5">
			<div
				data-hint={moved ? undefined : ''}
				data-glide={glide ? '' : undefined}
				style={{ '--cut': `${cut}%` }}
				className="@container relative select-none data-glide:transition-[--cut] data-glide:duration-700 data-hint:animate-fridge-nudge motion-reduce:animate-none motion-reduce:transition-none"
			>
				<img
					src="/landing/fridge.svg"
					width={680}
					height={664}
					alt=""
					className="h-auto w-full drop-shadow-[0_14px_12px_rgb(74_55_40/0.3)]"
				/>
				<span aria-hidden data-swatch="tomato" className="absolute -top-1 left-[36%] size-6 magnet" />
				<div aria-hidden className="absolute inset-0 font-hand text-[4.4cqw] leading-[1.05] font-bold">
					<ul className="absolute inset-0 text-muted-foreground [clip-path:inset(0_calc(100%-var(--cut))_0_0)]">
						{notes.map(({ product, side, top, rotate }) => (
							<Note key={product} side={side} style={{ top, rotate }}>
								<RichText
									id={`fridge.notes.${product}`}
									values={{
										s: (chunks) => <s className="decoration-2">{chunks}</s>,
										doubt: (chunks) => <span className="text-destructive">{chunks}</span>,
									}}
								/>
							</Note>
						))}
					</ul>
					<ul className="absolute inset-0 text-primary [clip-path:inset(0_0_0_var(--cut))]">
						{notes.map(({ product, side, top, expiryStatus, daysLeft }) => (
							<Note key={product} side={side} style={{ top }}>
								{t(`fridge.products.${product}`)}
								<br />
								<span
									data-status={expiryStatus}
									className="-ml-[0.2em] box-decoration-clone px-[0.2em] data-[status=expired]:[--highlight:var(--color-tomato)] data-[status=expired]:highlight data-[status=soon]:highlight"
								>
									{expiryLabel(
										{ expiryStatus, daysLeft, expiresOn: dateIn({ days: daysLeft ?? 0 }, today) },
										t,
										locale,
									)}
								</span>
							</Note>
						))}
					</ul>
				</div>

				<span
					aria-hidden
					className="pointer-events-none absolute -inset-y-2 left-(--cut) z-20 w-0.75 -translate-x-1/2 rounded-full bg-primary"
				>
					<span className="absolute top-[88%] left-1/2 grid size-10 -translate-1/2 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_0_0_4px_rgb(255_254_251/0.85),0_8px_12px_-6px_rgb(41_35_30/0.6)]">
						<ChevronsLeftRightIcon className="size-5" strokeWidth={2.5} />
					</span>
				</span>
				<input
					type="range"
					min={0}
					max={100}
					value={cut}
					onChange={(event) => show(Number(event.target.value), false)}
					aria-label={t('fridge.compare')}
					className="absolute -inset-y-2 left-0 z-30 h-[calc(100%+1rem)] w-full cursor-ew-resize touch-pan-y opacity-0"
				/>
			</div>

			<figcaption className="flex justify-between gap-3 text-sm">
				<button
					type="button"
					aria-pressed={cut >= 75}
					onClick={() => toggleSide(100)}
					className="border-b-2 border-transparent py-1.5 font-bold text-muted-foreground transition-colors hover:text-foreground aria-pressed:border-primary aria-pressed:text-foreground"
				>
					{t('fridge.without')}
				</button>
				<button
					type="button"
					aria-pressed={cut <= 25}
					onClick={() => toggleSide(0)}
					className="border-b-2 border-transparent py-1.5 font-bold text-muted-foreground transition-colors hover:text-foreground aria-pressed:border-primary aria-pressed:text-foreground"
				>
					{t('fridge.with')}
				</button>
			</figcaption>
		</figure>
	);
}
