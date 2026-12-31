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
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { useTranslate } from '~/lib/translate';

export function HouseholdMenu() {
	const t = useTranslate();
	const { url, props } = usePage();
	const router = useRouter();
	const { household, households = [], invitations = [] } = props;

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
						aria-label={t(invitations.length > 0 ? 'households.menu.current_invited' : 'households.menu.current', {
							household: household.name,
						})}
						className="max-w-56 min-w-0 shrink gap-1.5 pr-2 pl-2.5 font-normal"
					/>
				}
			>
				<HouseIcon className="text-muted-foreground max-sm:hidden" />
				<span className="truncate">{household.name}</span>
				{invitations.length > 0 && <span className="size-2 shrink-0 rounded-full bg-tomato" />}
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
				{invitations.length > 0 && (
					<>
						<DropdownMenuGroup>
							<DropdownMenuLabel className="px-2.5">
								{t('households.menu.invitations', { count: invitations.length })}
							</DropdownMenuLabel>
							{invitations.map((invitation) => (
								<DropdownMenuItem
									key={invitation.id}
									className="min-h-11 px-2.5"
									render={<Link href={`${client.urlFor('account.show')}#invitations`} />}
								>
									<span className="size-2 shrink-0 rounded-full bg-tomato" />
									<span className="min-w-0 flex-1 truncate">{invitation.householdName}</span>
									<span className="font-semibold text-primary">{t('common.see')}</span>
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
