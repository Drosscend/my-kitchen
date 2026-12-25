import { CheckIcon, ChevronDownIcon, LanguagesIcon } from 'lucide-react';
import { type SeoMeta } from '~/components/seo';
import { Button } from '~/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { useTranslate } from '~/lib/translate';

interface LanguageMenuProps {
	current: string;
	alternates: SeoMeta['alternates'];
}

/**
 * Plain links: the document itself changes its language.
 */
export function LanguageMenu({ current, alternates }: LanguageMenuProps) {
	const t = useTranslate();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button variant="ghost" aria-label={t('layout.language')} className="gap-1.5 px-2 font-normal uppercase" />
				}
			>
				<LanguagesIcon className="text-muted-foreground" />
				{current.slice(0, 2)}
				<ChevronDownIcon className="text-muted-foreground" />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-52 p-1.5">
				{alternates.map(({ locale, name, url }) => (
					<DropdownMenuItem
						key={locale}
						aria-current={locale === current ? 'true' : undefined}
						className="min-h-10 px-2.5 aria-current:font-bold"
						render={<a href={new URL(url).pathname} hrefLang={locale} lang={locale} />}
					>
						<span className="flex-1">{name}</span>
						{locale === current && <CheckIcon />}
					</DropdownMenuItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
