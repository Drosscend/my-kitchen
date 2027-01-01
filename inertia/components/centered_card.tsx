import { type ReactNode } from 'react';

export function CenteredCard({ children }: { children: ReactNode }) {
	return (
		<main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10 sm:px-6">
			<section className="rounded-xl border bg-card p-6 shadow-xs sm:p-8">{children}</section>
		</main>
	);
}
