/**
 * The two ways to invite: the mail the application sends, and the link
 * pasted in a conversation.
 */
export function InvitationLetters() {
	return (
		<div className="mx-auto grid w-full max-w-130 gap-6">
			<div className="-rotate-1 rounded-[4px_4px_12px_4px] bg-card shadow-[0_0_0_1px_var(--color-border),0_24px_34px_-24px_rgb(41_35_30/0.6)]">
				<div className="flex items-center gap-3 border-b border-dashed px-5 py-3.5 text-sm">
					<img src="/logo.svg" alt="" className="size-7" />
					<span className="font-semibold">Mon Garde-Manger</span>
					<span className="ml-auto text-muted-foreground">08:12</span>
				</div>
				<div className="flex flex-col items-start gap-4 px-5 pt-5 pb-6">
					<p className="text-2xl leading-tight font-extrabold tracking-tight font-stretch-80%">
						Camille t'invite dans <span className="highlight">Foyer de Camille</span>
					</p>
					<span className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">
						Voir l'invitation
					</span>
				</div>
			</div>
			<div className="ml-auto w-[88%] rotate-1 rounded-2xl rounded-br-sm bg-[#dcefc9] px-4 py-3 text-[15px] shadow-[0_18px_24px_-20px_rgb(41_35_30/0.7)]">
				<p>Voilà le lien pour rejoindre le foyer</p>
				<p className="truncate font-medium text-primary underline">my-kitchen.kevin-dev.com/invitations/f7Kq2…</p>
			</div>
		</div>
	);
}
