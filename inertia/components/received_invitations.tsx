import { Form, useRouter } from '@adonisjs/inertia/react';
import { format } from '#core/dates';
import { type Data } from '@generated/data';
import { Button } from '~/components/ui/button';

function formatDate(value: string) {
	return format(value, 'd MMM yyyy');
}

export function ReceivedInvitations({ invitations }: { invitations: Data.Households.ReceivedInvitation[] }) {
	const router = useRouter();

	return (
		<ul id="invitations" aria-label="Invitations reçues" className="flex scroll-mt-6 flex-col gap-6">
			{invitations.map((invitation) => (
				<li
					key={invitation.id}
					data-swatch="tomato"
					className="relative flex max-w-140 flex-wrap items-center justify-between gap-4 rounded-[3px_3px_10px_3px] bg-note-soon px-5.5 pt-6 pb-5 shadow-[0_10px_18px_-12px_rgb(41_35_30/0.75)]"
				>
					<span aria-hidden className="absolute -top-2.25 left-1/2 size-5 -translate-x-1/2 magnet" />
					<div className="min-w-0 flex-[1_1_15rem]">
						<p className="text-[15px] leading-snug font-semibold">
							{invitation.inviterName} t'invite dans {invitation.householdName}
						</p>
						<p className="mt-0.5 text-sm text-muted-foreground">Jusqu'au {formatDate(invitation.expiresAt)}</p>
					</div>
					<div className="flex gap-2">
						<Button
							variant="outline"
							onClick={() =>
								router.delete(
									{ route: 'account.invitations.destroy', routeParams: { id: invitation.id } },
									{ preserveScroll: true },
								)
							}
						>
							Refuser
						</Button>
						<Form route="account.invitations.accept" routeParams={{ id: invitation.id }}>
							{({ processing }) => (
								<Button type="submit" disabled={processing}>
									Rejoindre
								</Button>
							)}
						</Form>
					</div>
				</li>
			))}
		</ul>
	);
}
