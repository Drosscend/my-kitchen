import { type ReactNode } from 'react';
import { CenteredCard } from '~/components/centered_card';

interface AuthShellProps {
	title: string;
	children: ReactNode;
	footer?: ReactNode;
}

export function AuthShell({ title, children, footer }: AuthShellProps) {
	return (
		<CenteredCard>
			<h1 className="mb-6 text-2xl">{title}</h1>
			{children}
			{footer && <div className="mt-6 border-t pt-5 text-center text-sm text-muted-foreground">{footer}</div>}
		</CenteredCard>
	);
}
