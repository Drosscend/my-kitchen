import { useRouter } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { PencilIcon } from 'lucide-react';
import { useState } from 'react';
import { AVATARS, type AvatarName } from '#core/domain/avatar';
import { localeNames, locales } from '#core/domain/locale';
import { type Data } from '@generated/data';
import { AvatarPicker } from '~/components/avatar_picker';
import { CatalogSelect } from '~/components/catalog_select';
import { TextField } from '~/components/form_field';
import { HouseholdMembers } from '~/components/household_members';
import { Button } from '~/components/ui/button';
import { WelcomeStep } from '~/components/welcome_step';
import { useTranslate } from '~/lib/translate';

const FIRST_AVATAR_COUNT = 12;

/**
 * The one drawn at sign-up, then some of each kind before all the others.
 */
function orderedAvatars(own: AvatarName) {
	const varied = AVATARS.filter((_, index) => index % 4 === 0);

	return [...new Set([own, ...varied, ...AVATARS])];
}

function selectText(input: HTMLInputElement | null) {
	input?.select();
}

/**
 * The button that had the focus is gone.
 */
function focusAvatars(list: HTMLDivElement | null) {
	list?.focus({ preventScroll: true });
}

interface WelcomeHelloProps {
	user: Data.Identity.User;
	account: Data.Identity.AccountDetails;
	household: Data.Households.HouseholdOverview;
}

export function WelcomeHello({ user, account, household }: WelcomeHelloProps) {
	const t = useTranslate();
	const router = useRouter();
	const { errors } = usePage().props;
	const inviter = household.canManage ? undefined : household.members.find(({ isCreator }) => isCreator);
	const [isRenaming, setRenaming] = useState(false);
	const [avatars] = useState(() => orderedAvatars(user.avatar));
	const [isShowingAll, setShowingAll] = useState(false);

	function save(changes: { name?: string; locale?: string }) {
		const profile = { name: user.name, locale: account.locale, timeZone: account.timeZone, ...changes };

		router.visit(
			{ route: 'account.profile.update' },
			{
				data: profile,
				errorBag: 'profile',
				preserveScroll: true,
				preserveState: true,
				optimistic: () => ({ user: { ...user, name: profile.name } }),
			},
		);
	}

	function rename(typed: string) {
		const name = typed.trim();

		if (name && name !== user.name) {
			save({ name });
		}

		setRenaming(false);
	}

	return (
		<WelcomeStep
			scene={
				<div inert className="max-md:hidden">
					<HouseholdMembers
						household={{
							...household,
							canManage: false,
							members: household.members.map((member) =>
								member.email === user.email ? { ...member, name: user.name, avatar: user.avatar } : member,
							),
						}}
					/>
				</div>
			}
			title={t('welcome.hello.title', { name: user.name })}
			titleAction={
				!isRenaming && (
					<Button
						variant="ghost"
						size="icon"
						aria-label={t('welcome.hello.rename')}
						onClick={() => setRenaming(true)}
						className="text-muted-foreground"
					>
						<PencilIcon />
					</Button>
				)
			}
			lead="welcome.hello.lead"
			intro={
				<>
					<CatalogSelect
						ariaLabel={t('account.language')}
						options={locales.map((value) => ({ value, label: localeNames[value] }))}
						value={account.locale}
						onValueChange={(locale) => save({ locale })}
						triggerClassName="w-fit bg-card"
					/>
					{inviter && <p className="text-lg font-semibold">{t('welcome.invited', { name: inviter.name })}</p>}
				</>
			}
		>
			<div className="flex max-w-120 flex-col gap-4">
				{(isRenaming || errors.name) && (
					<TextField
						ref={selectText}
						label={t('common.first_name')}
						defaultValue={user.name}
						onBlur={(event) => rename(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === 'Enter') {
								rename(event.currentTarget.value);
							} else if (event.key === 'Escape') {
								setRenaming(false);
							}
						}}
						autoComplete="given-name"
						maxLength={100}
						error={errors.name}
						className="[&_input]:bg-card"
					/>
				)}
				<div
					ref={isShowingAll ? focusAvatars : undefined}
					tabIndex={-1}
					data-all={isShowingAll ? '' : undefined}
					className="-m-2 p-2 outline-none data-all:aspect-2/1 data-all:overflow-y-auto data-all:overscroll-contain data-all:mask-b-from-85% data-all:pb-8 md:data-all:aspect-9/4"
				>
					<AvatarPicker user={user} avatars={isShowingAll ? avatars : avatars.slice(0, FIRST_AVATAR_COUNT)} />
				</div>
				{!isShowingAll && (
					<Button variant="link" className="self-start px-0" onClick={() => setShowingAll(true)}>
						{t('welcome.hello.all_avatars', { count: avatars.length })}
					</Button>
				)}
			</div>
		</WelcomeStep>
	);
}
