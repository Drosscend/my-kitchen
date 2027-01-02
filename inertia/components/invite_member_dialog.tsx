import { Form } from '@adonisjs/inertia/react';
import { router } from '@inertiajs/react';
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

export function InvitationLink({ url }: { url: string }) {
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
			<Input
				readOnly
				value={url}
				className="bg-card"
				aria-label={t('households.invite.link')}
				onFocus={(event) => event.target.select()}
			/>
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
	household,
	invitationLink,
}: {
	household: Data.Households.HouseholdOverview;
	invitationLink?: string;
}) {
	const t = useTranslate();
	const [isOpen, setOpen] = useState(false);
	const routeParams = { household: household.id };

	function changeOpen(open: boolean) {
		setOpen(open);

		// A link is shown once: the next opening offers to invite someone else.
		if (!open && invitationLink) {
			router.reload();
		}
	}

	return (
		<DialogSheet open={isOpen} onOpenChange={changeOpen}>
			<DialogTrigger render={<Button className="w-full" />}>
				<UserPlusIcon data-icon="inline-start" />
				{t('households.invite.action')}
			</DialogTrigger>
			<DialogSheetContent>
				<DialogHeader>
					<DialogTitle className="text-xl font-extrabold">
						{invitationLink ? t('households.invite.link') : t('households.invite.title', { household: household.name })}
					</DialogTitle>
				</DialogHeader>
				{invitationLink ? (
					<InvitationLink url={invitationLink} />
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
							<RichText id="households.invite.link_description" values={{ household: household.name }} />
						</p>
					</div>
				)}
			</DialogSheetContent>
		</DialogSheet>
	);
}
