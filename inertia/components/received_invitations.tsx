import { Form, useRouter } from '@adonisjs/inertia/react';
import { type Data } from '@generated/data';
import { RichText } from '~/components/rich_text';
import { Button } from '~/components/ui/button';
import { useDateFormat } from '~/lib/dates';
import { withItemRemoved } from '~/lib/optimistic';
import { useTranslate } from '~/lib/translate';

export function ReceivedInvitations({ invitations }: { invitations: Data.Households.ReceivedInvitation[] }) {
	const t = useTranslate();
	const router = useRouter();
	const date = useDateFormat();

	return (
		<ul id="invitations" aria-label={t('account.invitations.title')} className="flex scroll-mt-6 flex-col gap-6">
			{invitations.map((invitation) => (
				<li
					key={invitation.id}
					data-swatch="tomato"
					className="relative flex max-w-140 flex-wrap items-center justify-between gap-4 rounded-[3px_3px_10px_3px] bg-note-soon px-5.5 pt-6 pb-5 shadow-[0_10px_18px_-12px_rgb(41_35_30/0.75)]"
				>
					<span aria-hidden className="absolute -top-2.25 left-1/2 size-5 -translate-x-1/2 magnet" />
					<div className="min-w-0 flex-[1_1_15rem]">
						<p className="text-[15px] leading-snug font-semibold">
							<RichText
								id="account.invitations.invited_by"
								values={{ inviter: invitation.inviterName, household: invitation.householdName }}
							/>
						</p>
						<p className="mt-0.5 text-sm text-muted-foreground">
							<RichText id="account.invitations.until" values={{ day: date.day(invitation.expiresAt) }} />
						</p>
					</div>
					<div className="flex gap-2">
						<Button
							variant="outline"
							onClick={() =>
								router.delete(
									{ route: 'account.invitations.destroy', routeParams: { id: invitation.id } },
									{ preserveScroll: true, optimistic: withItemRemoved('invitations', invitation.id) },
								)
							}
						>
							{t('account.invitations.decline')}
						</Button>
						<Form route="account.invitations.accept" routeParams={{ id: invitation.id }}>
							{({ processing }) => (
								<Button type="submit" disabled={processing}>
									{t('account.invitations.join')}
								</Button>
							)}
						</Form>
					</div>
				</li>
			))}
		</ul>
	);
}
