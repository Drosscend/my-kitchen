import { type ReactNode } from 'react';

/**
 * Above the tabs on a phone, at the bottom of the window elsewhere: its page leaves room under its content.
 */
export function FloatingBar({ children }: { children: ReactNode }) {
	return (
		<div className="pointer-events-none fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 px-3 pb-4 md:bottom-0 md:pb-6">
			<div className="pointer-events-auto mx-auto flex w-full max-w-lg items-center gap-3 rounded-2xl bg-card p-2 shadow-[0_12px_28px_-10px_rgb(41_35_30/0.5)] ring-1 ring-foreground/10">
				{children}
			</div>
		</div>
	);
}
