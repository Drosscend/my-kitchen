import { Form, useRouter } from '@adonisjs/inertia/react';
import { LinkIcon, MailIcon, UserPlusIcon } from 'lucide-react';
import { useState } from 'react';
import { type Data } from '@generated/data';
import { CopyButton } from '~/components/copy_button';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { TextField } from '~/components/form_field';
import { RichText } from '~/components/rich_text';
import { ShareButton } from '~/components/share_button';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { Input } from '~/components/ui/input';
import { usesTouch } from '~/lib/touch';
import { useTranslate } from '~/lib/translate';

function InviteMemberDialogLink({ url }: { url: string }) {
	const t = useTranslate();
	const isShareFirst = usesTouch() && 'share' in navigator;

	const shareButton = (
		<ShareButton
			data={{ title: t('households.invite.share_title'), url }}
			variant={isShareFirst ? 'default' : 'outline'}
			size="lg"
			className="flex-1"
		/>
	);

	return (
		<div className="flex flex-col gap-5">
			<p className="font-semibold">{t('households.invite.shown_once')}</p>
			<Input readOnly value={url} aria-label={t('households.invite.link')} onFocus={(event) => event.target.select()} />
			<div className="flex flex-wrap gap-2">
				{isShareFirst && shareButton}
				<CopyButton
					text={() => url}
					label={t('households.invite.copy_link')}
					variant={isShareFirst ? 'outline' : 'default'}
					size="lg"
					className="flex-1"
				/>
				{!isShareFirst && shareButton}
			</div>
			<p className="text-muted-foreground">{t('households.invite.link_open')}</p>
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
	const t = useTranslate();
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
				<DialogTrigger className="flex min-h-35 flex-1 items-center justify-center gap-2.5 rounded-[4px_4px_12px_4px] border-[1.5px] border-dashed border-input text-base font-bold text-primary hover:bg-card/60 max-sm:min-h-18">
					<UserPlusIcon aria-hidden className="size-5" />
					{t('households.invite.action')}
				</DialogTrigger>
			</li>
			<DialogSheetContent>
				<DialogHeader>
					<DialogTitle className="text-xl font-extrabold">
						{invitationLink ? t('households.invite.link') : t('households.invite.title', { household: details.name })}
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
										label={t('common.email')}
										autoComplete="off"
										required
										error={errors.email}
									/>
									<Button type="submit" size="lg" disabled={processing} className="w-full">
										<MailIcon data-icon="inline-start" />
										{t('households.invite.send')}
									</Button>
								</>
							)}
						</Form>
						<div className="flex items-center gap-3 text-sm font-semibold text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
							{t('common.or')}
						</div>
						<Form
							route="households.invitation_links.store"
							routeParams={routeParams}
							options={{ preserveScroll: true }}
						>
							{({ processing }) => (
								<Button type="submit" variant="outline" size="lg" disabled={processing} className="w-full">
									<LinkIcon data-icon="inline-start" />
									{t('households.invite.create_link')}
								</Button>
							)}
						</Form>
						<p className="text-muted-foreground">
							<RichText id="households.invite.link_description" values={{ household: details.name }} />
						</p>
					</div>
				)}
			</DialogSheetContent>
		</DialogSheet>
	);
}
