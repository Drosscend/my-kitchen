import { Form, useRouter } from '@adonisjs/inertia/react';
import { type Data } from '@generated/data';
import { RichText } from '~/components/rich_text';
import { Button } from '~/components/ui/button';
import { useDateFormat } from '~/lib/dates';
import { withItemRemoved } from '~/lib/optimistic';
import { useTranslate } from '~/lib/translate';

export function ReceivedInvitations({
	invitations,
	onJoin,
}: {
	invitations: Data.Households.ReceivedInvitation[];
	onJoin: () => void;
}) {
	const t = useTranslate();
	const router = useRouter();
	const date = useDateFormat();

	return (
		<ul aria-label={t('notifications.invitations')} className="flex flex-col gap-6 px-4 pt-3 pb-5">
			{invitations.map((invitation) => (
				<li
					key={invitation.id}
					data-swatch="tomato"
					className="relative flex flex-col gap-3 pinned bg-note-soon px-4.5 pt-5.5 pb-4"
				>
					<span aria-hidden className="absolute -top-2.25 left-1/2 size-5 -translate-x-1/2 magnet" />
					<div>
						<p className="text-base leading-snug font-semibold">
							<RichText
								id="notifications.invitation.invited_by"
								values={{ inviter: invitation.inviterName, household: invitation.householdName }}
							/>
						</p>
						<p className="mt-0.5 text-sm text-muted-foreground">
							<RichText id="notifications.invitation.until" values={{ day: date.day(invitation.expiresAt) }} />
						</p>
					</div>
					<div className="flex gap-2 *:flex-1">
						<Form route="account.invitations.accept" routeParams={{ id: invitation.id }} onSuccess={onJoin}>
							{({ processing }) => (
								<Button type="submit" disabled={processing} className="w-full">
									{t('notifications.invitation.join')}
								</Button>
							)}
						</Form>
						<Button
							variant="outline"
							onClick={() =>
								router.delete(
									{ route: 'account.invitations.destroy', routeParams: { id: invitation.id } },
									{ preserveScroll: true, optimistic: withItemRemoved('invitations', invitation.id) },
								)
							}
						>
							{t('notifications.invitation.decline')}
						</Button>
					</div>
				</li>
			))}
		</ul>
	);
}
