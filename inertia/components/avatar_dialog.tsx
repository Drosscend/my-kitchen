import { useRouter } from '@adonisjs/inertia/react';
import { CheckIcon } from 'lucide-react';
import { useState } from 'react';
import { AVATARS, type AvatarName } from '#core/domain/avatar';
import { type Data } from '@generated/data';
import { Avatar } from '~/components/avatar';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { Toggle } from '~/components/ui/toggle';
import { ToggleGroup } from '~/components/ui/toggle-group';
import { useTranslate } from '~/lib/translate';

export function AvatarDialog({ user }: { user: Data.Identity.User }) {
	const t = useTranslate();
	const router = useRouter();
	const [isOpen, setIsOpen] = useState(false);

	function choose(avatar: AvatarName) {
		setIsOpen(false);

		router.visit(
			{ route: 'account.avatar.update' },
			{
				data: { avatar },
				preserveScroll: true,
				preserveState: true,
				optimistic: () => ({ user: { ...user, avatar } }),
			},
		);
	}

	return (
		<DialogSheet open={isOpen} onOpenChange={setIsOpen}>
			<DialogTrigger render={<Button variant="outline" />}>{t('account.avatar.change')}</DialogTrigger>
			<DialogSheetContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="text-xl leading-tight font-extrabold">{t('account.avatar.choose')}</DialogTitle>
				</DialogHeader>
				<ToggleGroup
					aria-label={t('account.avatar.title')}
					value={[user.avatar]}
					className="grid w-full grid-cols-6 gap-2 sm:grid-cols-8"
				>
					{AVATARS.map((avatar) => (
						<Toggle
							key={avatar}
							value={avatar}
							aria-label={t(`account.avatars.${avatar}`)}
							onClick={() => choose(avatar)}
							className="group/avatar relative h-auto min-w-0 rounded-full p-0 ring-offset-2 ring-offset-popover outline-none hover:bg-transparent hover:ring-2 hover:ring-input focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-transparent aria-pressed:ring-2 aria-pressed:ring-primary"
						>
							<Avatar name={avatar} className="w-full" />
							<span className="absolute -right-1 -bottom-1 hidden size-5 place-items-center rounded-full bg-primary text-primary-foreground ring-2 ring-popover group-aria-pressed/avatar:grid">
								<CheckIcon aria-hidden className="size-3" strokeWidth={3.5} />
							</span>
						</Toggle>
					))}
				</ToggleGroup>
			</DialogSheetContent>
		</DialogSheet>
	);
}
