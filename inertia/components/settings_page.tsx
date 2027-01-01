import { Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { ChevronLeftIcon } from 'lucide-react';
import { type ComponentProps, type ReactNode } from 'react';
import { Page, PageHeader } from '~/components/page';

interface SettingsPageProps {
	heading: ComponentProps<typeof PageHeader>;
	menu: ReactNode;
	menuHref: string;
	/**
	 * A phone then shows the menu alone, and a wide screen the menu beside the section.
	 */
	isMenuOpen?: boolean;
	title: string;
	children: ReactNode;
}

export function SettingsPage({ heading, menu, menuHref, isMenuOpen = false, title, children }: SettingsPageProps) {
	return (
		<>
			<Head title={isMenuOpen ? heading.title : title} />
			<Page>
				<div data-menu={isMenuOpen} className="group/settings">
					<div className="group-data-[menu=true]/settings:hidden lg:hidden">
						<Link
							href={menuHref}
							className="mb-3 inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
						>
							<ChevronLeftIcon aria-hidden className="size-4" />
							{heading.title}
						</Link>
						<PageHeader title={title} />
					</div>
					<div className="group-data-[menu=false]/settings:max-lg:hidden">
						<PageHeader {...heading} />
					</div>
					<div className="grid items-start gap-10 lg:grid-cols-[22rem_minmax(0,1fr)]">
						<div className="flex flex-col gap-3.5 group-data-[menu=false]/settings:max-lg:hidden">{menu}</div>
						<section
							aria-label={title}
							className="flex min-w-0 flex-col gap-3.5 group-data-[menu=true]/settings:max-lg:hidden"
						>
							<h2 className="text-xl leading-tight max-lg:hidden">{title}</h2>
							{children}
						</section>
					</div>
				</div>
			</Page>
		</>
	);
}
