import { useState } from 'react';
import { AVATARS } from '#core/domain/avatar';
import { type Data } from '@generated/data';
import { AvatarPicker } from '~/components/avatar_picker';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { useTranslate } from '~/lib/translate';

export function AvatarDialog({ user }: { user: Data.Identity.User }) {
	const t = useTranslate();
	const [isOpen, setIsOpen] = useState(false);

	return (
		<DialogSheet open={isOpen} onOpenChange={setIsOpen}>
			<DialogTrigger render={<Button variant="outline" />}>{t('account.avatar.change')}</DialogTrigger>
			<DialogSheetContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="text-xl leading-tight font-extrabold">{t('account.avatar.choose')}</DialogTitle>
				</DialogHeader>
				<AvatarPicker user={user} avatars={AVATARS} onChoose={() => setIsOpen(false)} className="sm:grid-cols-8" />
			</DialogSheetContent>
		</DialogSheet>
	);
}
