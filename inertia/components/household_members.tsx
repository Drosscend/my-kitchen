import { useRouter } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { LinkIcon, MailIcon, UserMinusIcon, XIcon } from 'lucide-react';
import { type ReactNode } from 'react';
import { type Data } from '@generated/data';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { InviteMemberDialog } from '~/components/invite_member_dialog';
import { RichText } from '~/components/rich_text';
import { Button } from '~/components/ui/button';
import { useDateFormat } from '~/lib/dates';
import { useTranslate } from '~/lib/translate';

function HouseholdMembersCard({
	avatar,
	label,
	value,
	isPending,
	children,
}: {
	avatar: ReactNode;
	label: ReactNode;
	value: string;
	isPending?: boolean;
	children?: ReactNode;
}) {
	return (
		<li
			data-pending={isPending ? '' : undefined}
			className="flex min-w-0 flex-col gap-3 rounded-[4px_4px_12px_4px] bg-card px-5 pt-5.5 pb-4.5 shadow-[0_0_0_1px_var(--color-border),0_12px_20px_-14px_rgb(41_35_30/0.6)] data-pending:border-[1.5px] data-pending:border-dashed data-pending:border-input data-pending:bg-transparent data-pending:shadow-none max-sm:p-4"
		>
			<div className="flex min-w-0 items-center gap-3">
				{avatar}
				<div className="min-w-0 flex-1">
					<p className="truncate text-[15px] leading-snug font-semibold">{label}</p>
					<p className="truncate text-sm text-muted-foreground">{value}</p>
				</div>
			</div>
			{children && (
				<div className="mt-auto flex min-h-10 items-center justify-between gap-2 max-sm:min-h-0">{children}</div>
			)}
		</li>
	);
}

function HouseholdMembersBadge({ children }: { children: ReactNode }) {
	return (
		<span className="inline-flex h-5.5 items-center rounded-md bg-muted px-2 text-xs font-semibold whitespace-nowrap text-muted-foreground">
			{children}
		</span>
	);
}

export function HouseholdMembers({
	details,
	canManage,
	invitationLink,
}: {
	details: Data.Households.HouseholdDetails;
	canManage: boolean;
	invitationLink?: string;
}) {
	const t = useTranslate();
	const { user } = usePage().props;
	const router = useRouter();
	const date = useDateFormat();

	function cancelInvitation(invitation: Data.Households.HouseholdDetails['invitations'][number]) {
		router.delete(
			{
				route: 'households.invitations.destroy',
				routeParams: { household: details.id, id: invitation.id },
			},
			{
				preserveScroll: true,
				optimistic: (props) => {
					// SAFETY: Only the household page renders the members, from its `details` prop.
					const current = props.details as Data.Households.HouseholdDetails;
					const invitations = current.invitations.filter(({ id }) => id !== invitation.id);

					return { details: { ...current, invitations } };
				},
			},
		);
	}

	return (
		<ul className="grid grid-cols-[repeat(auto-fill,minmax(15.5rem,1fr))] gap-x-5 gap-y-6 max-sm:gap-4">
			{details.members.map((member, index) => (
				<HouseholdMembersCard
					key={member.id}
					avatar={
						<span
							aria-hidden
							data-swatch={(['mustard', 'sage', 'cornflower', 'tomato', 'cinnamon'] as const)[index % 5]}
							className="grid size-13 shrink-0 place-items-center magnet text-xl font-extrabold"
						>
							{member.name.charAt(0).toUpperCase()}
						</span>
					}
					label={
						<>
							{member.name}
							{member.email === user?.email && (
								<span className="font-normal text-muted-foreground">
									{' '}
									<RichText id="households.members.you" />
								</span>
							)}
						</>
					}
					value={member.email}
				>
					{member.isCreator && <HouseholdMembersBadge>{t('households.members.manages')}</HouseholdMembersBadge>}
					{canManage && !member.isCreator && (
						<ConfirmDeleteDialog
							title={t('households.members.remove_title', { name: member.name })}
							description={t('households.members.remove_description', { name: member.name, household: details.name })}
							confirmLabel={t('households.members.remove', { name: member.name })}
							onConfirm={() =>
								router.delete(
									{
										route: 'households.members.destroy',
										routeParams: { household: details.id, id: member.id },
									},
									{ preserveScroll: true },
								)
							}
							trigger={
								<Button
									variant="ghost"
									size="icon"
									aria-label={t('households.members.remove', { name: member.name })}
									className="ml-auto"
								>
									<UserMinusIcon className="text-muted-foreground" />
								</Button>
							}
						/>
					)}
				</HouseholdMembersCard>
			))}
			{canManage &&
				details.invitations.map((invitation) => (
					<HouseholdMembersCard
						key={invitation.id}
						isPending
						avatar={
							<span
								aria-hidden
								className="grid size-13 shrink-0 place-items-center rounded-full border-[1.5px] border-dashed border-input text-muted-foreground"
							>
								{invitation.email ? <MailIcon className="size-5" /> : <LinkIcon className="size-5" />}
							</span>
						}
						label={invitation.email ?? t('households.invite.link')}
						value={t('households.members.invited_until', { day: date.dayOfYear(invitation.expiresAt) })}
					>
						<HouseholdMembersBadge>{t('households.members.pending')}</HouseholdMembersBadge>
						<Button
							variant="ghost"
							size="icon"
							aria-label={
								invitation.email
									? t('households.members.cancel_invitation', { email: invitation.email })
									: t('households.members.cancel_link')
							}
							onClick={() => cancelInvitation(invitation)}
						>
							<XIcon className="text-muted-foreground" />
						</Button>
					</HouseholdMembersCard>
				))}
			{canManage && <InviteMemberDialog details={details} invitationLink={invitationLink} />}
		</ul>
	);
}
