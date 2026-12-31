import { type ReactNode } from 'react';

export function Page({ children }: { children: ReactNode }) {
	return <main className="page-width flex-1 pt-6 pb-12 sm:pt-8">{children}</main>;
}

interface PageHeaderProps {
	title: string;
	titleAction?: ReactNode;
	meta?: ReactNode;
	actions?: ReactNode;
}

export function PageHeader({ title, titleAction, meta, actions }: PageHeaderProps) {
	return (
		<div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 sm:mb-8">
			<div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-2">
				<h1 className="text-4xl leading-none sm:text-5xl">{title}</h1>
				{titleAction && <div className="self-center">{titleAction}</div>}
				{meta && <span className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">{meta}</span>}
			</div>
			{actions && (
				<div className="flex flex-wrap items-center gap-2 max-sm:*:grow max-sm:*:basis-[calc(50%-0.25rem)] max-sm:has-[>[data-slot=button]~[data-slot=button]]:w-full">
					{actions}
				</div>
			)}
		</div>
	);
}
