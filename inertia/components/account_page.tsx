import { Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { ChevronLeftIcon } from 'lucide-react';
import { type ReactNode } from 'react';
import { type Data } from '@generated/data';
import { AccountMenu } from '~/components/account_menu';
import { Page, PageHeader } from '~/components/page';
import { SignOutButton } from '~/components/sign_out_button';
import { useTranslate } from '~/lib/translate';

interface AccountPageProps {
	menu: Data.Identity.AccountMenu;
	title: string;
	/**
	 * A phone then shows the menu alone, and a wide screen the menu beside the content.
	 */
	isMenuOpen?: boolean;
	children: ReactNode;
}

export function AccountPage({ menu, title, isMenuOpen = false, children }: AccountPageProps) {
	const t = useTranslate();

	return (
		<>
			<Head title={isMenuOpen ? t('account.title') : title} />
			<Page>
				<div data-menu={isMenuOpen} className="group/account">
					<div className="group-data-[menu=true]/account:hidden lg:hidden">
						<Link
							route="account.show"
							className="mb-3 inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
						>
							<ChevronLeftIcon aria-hidden className="size-4" />
							{t('account.title')}
						</Link>
						<PageHeader title={title} />
					</div>
					<div className="group-data-[menu=false]/account:max-lg:hidden">
						<PageHeader title={t('account.title')} actions={<SignOutButton />} />
					</div>
					<div className="grid items-start gap-10 lg:grid-cols-[22rem_minmax(0,1fr)]">
						<div className="group-data-[menu=false]/account:max-lg:hidden">
							<AccountMenu {...menu} />
						</div>
						<section
							aria-label={title}
							className="flex min-w-0 flex-col gap-3.5 group-data-[menu=true]/account:max-lg:hidden"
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
