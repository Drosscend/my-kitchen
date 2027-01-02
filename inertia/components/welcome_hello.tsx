import { useRouter } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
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

interface WelcomeHelloProps {
	user: Data.Identity.User;
	account: Data.Identity.AccountDetails;
	household: Data.Households.HouseholdOverview;
	formId: string;
	onNext: () => void;
}

export function WelcomeHello({ user, account, household, formId, onNext }: WelcomeHelloProps) {
	const t = useTranslate();
	const router = useRouter();
	const { errors } = usePage().props;
	const inviter = household.canManage ? undefined : household.members.find(({ isCreator }) => isCreator);
	const [name, setName] = useState(user.name);
	const [avatars] = useState(() => orderedAvatars(user.avatar));
	const [isShowingAll, setShowingAll] = useState(false);

	function save(changes: { name?: string; locale?: string }) {
		const profile = { name: name.trim() || user.name, locale: account.locale, timeZone: account.timeZone, ...changes };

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

	function saveName() {
		if (name.trim() && name.trim() !== user.name) {
			save({});
		}
	}

	return (
		<WelcomeStep
			isFirst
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
			title={t('welcome.hello.title')}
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
			<form
				id={formId}
				onSubmit={(event) => {
					event.preventDefault();
					saveName();
					onNext();
				}}
				className="flex max-w-120 flex-col gap-4"
			>
				<TextField
					label={t('welcome.hello.first_name')}
					value={name}
					onChange={(event) => setName(event.target.value)}
					onBlur={saveName}
					autoComplete="given-name"
					maxLength={100}
					pattern=".*\S.*"
					required
					error={errors.name}
					className="[&_input]:bg-card"
				/>
				<AvatarPicker user={user} avatars={isShowingAll ? avatars : avatars.slice(0, FIRST_AVATAR_COUNT)} />
				{!isShowingAll && (
					<Button variant="link" className="self-start px-0" onClick={() => setShowingAll(true)}>
						{t('welcome.hello.all_avatars', { count: avatars.length })}
					</Button>
				)}
			</form>
		</WelcomeStep>
	);
}
