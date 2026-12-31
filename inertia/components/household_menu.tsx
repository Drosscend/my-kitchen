import { Link, useRouter } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { CheckIcon, ChevronDownIcon, HouseIcon, SettingsIcon } from 'lucide-react';
import { client } from '~/client';
import { RichText } from '~/components/rich_text';
import { Button } from '~/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { useTranslate } from '~/lib/translate';

export function HouseholdMenu() {
	const t = useTranslate();
	const { url, props } = usePage();
	const router = useRouter();
	const { household, households = [] } = props;

	if (!household) {
		return null;
	}

	const isOnHouseholdPage = url.split('?')[0] === client.urlFor('households.show', { household: household.id });

	const section = (['shopping', 'recipes'] as const).find((candidate) =>
		url.startsWith(client.urlFor(`${candidate}.index`, { household: household.id })),
	);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="outline"
						aria-label={t('households.menu.current', { household: household.name })}
						className="max-w-56 min-w-0 shrink gap-1.5 pr-2 pl-2.5 font-normal"
					/>
				}
			>
				<HouseIcon className="text-muted-foreground max-sm:hidden" />
				<span className="truncate">{household.name}</span>
				<ChevronDownIcon className="text-muted-foreground" />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="start" className="w-78 max-w-[calc(100vw-2rem)] p-1.5">
				{households.length > 1 && (
					<>
						<DropdownMenuGroup>
							{households.map(({ id, name }) => (
								<DropdownMenuItem
									key={id}
									aria-current={id === household.id ? 'true' : undefined}
									className="min-h-11 px-2.5 aria-current:font-bold"
									onSelect={() =>
										router.visit({
											route: isOnHouseholdPage ? 'households.show' : `${section ?? 'inventory'}.index`,
											routeParams: { household: id },
										})
									}
								>
									<span className="min-w-0 flex-1 truncate">{name}</span>
									{id === household.id && <CheckIcon />}
								</DropdownMenuItem>
							))}
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
					</>
				)}
				<DropdownMenuItem
					className="min-h-11 px-2.5"
					render={<Link route="households.show" routeParams={{ household: household.id }} />}
				>
					<SettingsIcon />
					<span className="min-w-0 flex-1 truncate">
						<RichText id="households.menu.manage" values={{ household: household.name }} />
					</span>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
