import { Link } from '@adonisjs/inertia/react';
import { ChevronRightIcon, type LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';
import { type Swatch } from '~/lib/swatch';

interface SettingsMenuEntryProps {
	icon: LucideIcon;
	swatch: Swatch;
	label: string;
	value: string;
}

function SettingsMenuEntryContent({ icon: Icon, swatch, label, value }: SettingsMenuEntryProps) {
	return (
		<>
			<span data-swatch={swatch} className="grid size-10 shrink-0 place-items-center rounded-lg bg-(--swatch)/30">
				<Icon aria-hidden className="size-5" />
			</span>
			<span className="min-w-0 flex-1">
				<span className="block text-base leading-snug font-semibold">{label}</span>
				<span className="block text-sm wrap-anywhere text-muted-foreground">{value}</span>
			</span>
		</>
	);
}

export function SettingsMenuEntry(props: SettingsMenuEntryProps) {
	return (
		<div className="flex min-h-16 items-center gap-3 px-4.5 py-3">
			<SettingsMenuEntryContent {...props} />
		</div>
	);
}

interface SettingsMenuLinkProps extends SettingsMenuEntryProps {
	href: string;
	isCurrent?: boolean;
	children?: ReactNode;
}

export function SettingsMenuLink({ href, isCurrent, children, ...entry }: SettingsMenuLinkProps) {
	return (
		<Link
			href={href}
			aria-current={isCurrent ? 'page' : undefined}
			className="flex min-h-16 items-center gap-3 px-4.5 py-3 first:rounded-t-[inherit] last:rounded-b-[inherit] hover:bg-muted lg:aria-[current=page]:bg-note-ok"
		>
			<SettingsMenuEntryContent {...entry} />
			{children}
			<ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
		</Link>
	);
}
