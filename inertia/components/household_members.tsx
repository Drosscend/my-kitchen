import { useRouter } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { cn } from 'cn';
import { ChevronRightIcon, LinkIcon, MailIcon, UserMinusIcon, XIcon } from 'lucide-react';
import { type ReactNode } from 'react';
import { type Data } from '@generated/data';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { InviteMemberDialog } from '~/components/invite_member_dialog';
import { MemberAvatar } from '~/components/member_avatar';
import { RichText } from '~/components/rich_text';
import { SettingsCard } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { useDateFormat } from '~/lib/dates';
import { useTranslate } from '~/lib/translate';

type Household = Data.Households.HouseholdOverview;

function HouseholdMembersEntry({ avatar, label, value }: { avatar: ReactNode; label: ReactNode; value: string }) {
	return (
		<>
			{avatar}
			<span className="min-w-0 flex-1">
				<span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-base leading-snug font-semibold wrap-anywhere">
					{label}
				</span>
				<span className="block text-sm wrap-anywhere text-muted-foreground">{value}</span>
			</span>
		</>
	);
}

function HouseholdMembersSheet({
	avatar,
	label,
	value,
	description,
	children,
}: {
	avatar: (className: string) => ReactNode;
	label: string;
	value: string;
	description?: string;
	children: ReactNode;
}) {
	return (
		<DialogSheet>
			<DialogTrigger className="flex min-h-17 w-full items-center gap-3 px-4.5 py-3 text-left first:rounded-t-[inherit] last:rounded-b-[inherit] hover:bg-muted sm:px-6">
				<HouseholdMembersEntry avatar={avatar('size-11.5 text-lg')} label={label} value={value} />
				<ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
			</DialogTrigger>
			<DialogSheetContent>
				<DialogHeader className="flex-row items-center gap-4 pr-9 text-left">
					{avatar('size-16 text-2xl')}
					<div className="min-w-0">
						<DialogTitle className="text-xl leading-tight font-extrabold wrap-anywhere">{label}</DialogTitle>
						<p className="mt-1 text-sm wrap-anywhere text-muted-foreground">{value}</p>
					</div>
				</DialogHeader>
				{description && <DialogDescription className="text-base">{description}</DialogDescription>}
				{children}
			</DialogSheetContent>
		</DialogSheet>
	);
}

function HouseholdMembersMember({
	household,
	member,
	rank,
}: {
	household: Household;
	member: Household['members'][number];
	rank: number;
}) {
	const t = useTranslate();
	const router = useRouter();
	const { user } = usePage().props;

	if (household.canManage && !member.isCreator) {
		return (
			<HouseholdMembersSheet
				avatar={(className) => <MemberAvatar name={member.name} rank={rank} className={className} />}
				label={member.name}
				value={member.email}
				description={t('households.members.remove_description', { name: member.name, household: household.name })}
			>
				<Button
					variant="destructive"
					size="lg"
					className="w-full"
					onClick={() =>
						router.delete(
							{
								route: 'households.members.destroy',
								routeParams: { household: household.id, id: member.id },
							},
							{ preserveScroll: true, preserveState: true },
						)
					}
				>
					<UserMinusIcon data-icon="inline-start" />
					{t('households.members.remove')}
				</Button>
			</HouseholdMembersSheet>
		);
	}

	return (
		<div className="flex min-h-17 items-center gap-3 px-4.5 py-3 sm:px-6">
			<HouseholdMembersEntry
				avatar={<MemberAvatar name={member.name} rank={rank} className="size-11.5 text-lg" />}
				label={
					<>
						<span>
							{member.name}
							{member.email === user?.email && (
								<span className="font-normal text-muted-foreground">
									{' '}
									<RichText id="households.members.you" />
								</span>
							)}
						</span>
						{member.isCreator && (
							<span className="inline-flex h-6 items-center rounded-md bg-mustard/30 px-2 text-xs whitespace-nowrap">
								{t('households.members.manages')}
							</span>
						)}
					</>
				}
				value={member.email}
			/>
		</div>
	);
}

function HouseholdMembersInvitation({
	household,
	invitation,
}: {
	household: Household;
	invitation: Household['invitations'][number];
}) {
	const t = useTranslate();
	const router = useRouter();
	const date = useDateFormat();
	const Icon = invitation.email ? MailIcon : LinkIcon;

	return (
		<HouseholdMembersSheet
			avatar={(className) => (
				<span
					aria-hidden
					className={cn(
						'grid shrink-0 place-items-center rounded-full border-[1.5px] border-dashed border-input text-muted-foreground',
						className,
					)}
				>
					<Icon className="size-5" />
				</span>
			)}
			label={invitation.email ?? t('households.invite.link')}
			value={t('households.members.invited_until', { day: date.dayOfYear(invitation.expiresAt) })}
		>
			<Button
				variant="destructive"
				size="lg"
				className="w-full"
				onClick={() =>
					router.delete(
						{
							route: 'households.invitations.destroy',
							routeParams: { household: household.id, id: invitation.id },
						},
						{
							preserveScroll: true,
							preserveState: true,
							optimistic: (props) => {
								// SAFETY: Only the pages of the household render its invitations, from their `overview` prop.
								const current = props.overview as Household;
								const invitations = current.invitations.filter(({ id }) => id !== invitation.id);

								return { overview: { ...current, invitations } };
							},
						},
					)
				}
			>
				<XIcon data-icon="inline-start" />
				{t('households.members.cancel_invitation')}
			</Button>
		</HouseholdMembersSheet>
	);
}

export function HouseholdMembers({ household, invitationLink }: { household: Household; invitationLink?: string }) {
	const t = useTranslate();

	return (
		<>
			{!household.hasCreator && (
				<div className="relative mt-2.25 pinned bg-muted px-5.5 pt-6 pb-5">
					<span
						aria-hidden
						data-swatch="neutral"
						className="absolute -top-2.25 left-1/2 size-5 -translate-x-1/2 magnet"
					/>
					<p className="text-base leading-snug font-semibold">{t('households.nobody.title')}</p>
					<p className="mt-0.5 text-sm text-muted-foreground">{t('households.nobody.text')}</p>
				</div>
			)}
			<SettingsCard>
				{household.members.map((member, rank) => (
					<HouseholdMembersMember key={member.id} household={household} member={member} rank={rank} />
				))}
				{household.invitations.map((invitation) => (
					<HouseholdMembersInvitation key={invitation.id} household={household} invitation={invitation} />
				))}
				{household.canManage && (
					<div className="px-4.5 py-3 sm:px-6">
						<InviteMemberDialog household={household} invitationLink={invitationLink} />
					</div>
				)}
			</SettingsCard>
		</>
	);
}
