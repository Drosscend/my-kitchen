import { Form, useRouter } from '@adonisjs/inertia/react';
import { LinkIcon, MailIcon, ShareIcon, UserPlusIcon } from 'lucide-react';
import { useState } from 'react';
import { type Data } from '@generated/data';
import { CopyButton } from '~/components/copy_button';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { TextField } from '~/components/form_field';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { Input } from '~/components/ui/input';

function InviteMemberDialogLink({ url }: { url: string }) {
	return (
		<div className="flex flex-col gap-5">
			<p className="font-semibold">Copie ce lien maintenant : il ne sera plus affiché.</p>
			<Input readOnly value={url} aria-label="Lien d'invitation" onFocus={(event) => event.target.select()} />
			<div className="flex flex-wrap gap-2">
				<CopyButton text={() => url} label="Copier le lien" variant="default" />
				{'share' in navigator && (
					<Button
						variant="outline"
						onClick={() => {
							navigator.share({ title: 'Rejoins mon foyer sur Mon Garde-Manger', url }).catch(() => {});
						}}
					>
						<ShareIcon data-icon="inline-start" />
						Partager
					</Button>
				)}
			</div>
			<p className="text-muted-foreground">Toute personne qui l'ouvre pendant 7 jours peut rejoindre le foyer.</p>
		</div>
	);
}

export function InviteMemberDialog({
	details,
	invitationLink,
}: {
	details: Data.Households.HouseholdDetails;
	invitationLink?: string;
}) {
	const router = useRouter();
	const [isOpen, setOpen] = useState(false);
	const routeParams = { household: details.id };

	function changeOpen(open: boolean) {
		setOpen(open);

		// A link is shown once: the next opening offers to invite someone else.
		if (!open && invitationLink) {
			router.visit({ route: 'households.show', routeParams }, { preserveScroll: true, preserveState: true });
		}
	}

	return (
		<DialogSheet open={isOpen} onOpenChange={changeOpen}>
			<li className="flex">
				<DialogTrigger className="flex min-h-35 flex-1 items-center justify-center gap-2.5 rounded-[4px_4px_12px_4px] border-[1.5px] border-dashed border-input text-[15px] font-bold text-primary hover:bg-card/60 max-sm:min-h-18">
					<UserPlusIcon aria-hidden className="size-5" />
					Inviter quelqu'un
				</DialogTrigger>
			</li>
			<DialogSheetContent>
				<DialogHeader>
					<DialogTitle className="text-xl font-extrabold">
						{invitationLink ? "Lien d'invitation" : `Inviter dans ${details.name}`}
					</DialogTitle>
				</DialogHeader>
				{invitationLink ? (
					<InviteMemberDialogLink url={invitationLink} />
				) : (
					<div className="flex flex-col gap-5">
						<Form
							route="households.invitations.store"
							routeParams={routeParams}
							errorBag="invitation"
							options={{ preserveScroll: true }}
							onSuccess={(page) => page.flash.error || setOpen(false)}
							className="flex flex-col gap-5"
						>
							{({ errors, processing }) => (
								<>
									<TextField
										type="email"
										name="email"
										label="Adresse e-mail"
										autoComplete="off"
										required
										error={errors.email}
									/>
									<Button type="submit" disabled={processing} className="w-full">
										<MailIcon data-icon="inline-start" />
										Envoyer l'invitation
									</Button>
								</>
							)}
						</Form>
						<div className="flex items-center gap-3 text-[13px] font-semibold text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
							ou
						</div>
						<Form
							route="households.invitation_links.store"
							routeParams={routeParams}
							options={{ preserveScroll: true }}
						>
							{({ processing }) => (
								<Button type="submit" variant="outline" disabled={processing} className="w-full">
									<LinkIcon data-icon="inline-start" />
									Créer un lien à partager
								</Button>
							)}
						</Form>
						<p className="text-muted-foreground">
							Le lien ouvre {details.name} à toute personne qui le reçoit, pendant 7 jours.
						</p>
					</div>
				)}
			</DialogSheetContent>
		</DialogSheet>
	);
}
