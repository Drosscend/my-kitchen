import { CheckIcon, EllipsisVerticalIcon, ShareIcon, SquarePlusIcon } from 'lucide-react';
import { RichText } from '~/components/rich_text';
import { isAppleMobile } from '~/lib/apple_mobile';

const APPLE_STEPS = [
	{ icon: ShareIcon, text: 'phone.install.apple.share' },
	{ icon: SquarePlusIcon, text: 'phone.install.apple.home_screen' },
	{ icon: CheckIcon, text: 'phone.install.apple.add' },
];

const ANDROID_STEPS = [
	{ icon: EllipsisVerticalIcon, text: 'phone.install.android.menu' },
	{ icon: SquarePlusIcon, text: 'phone.install.android.home_screen' },
	{ icon: CheckIcon, text: 'phone.install.android.install' },
];

export function InstallSteps() {
	return (
		<ol>
			{(isAppleMobile() ? APPLE_STEPS : ANDROID_STEPS).map(({ icon: Icon, text }) => (
				<li key={text} className="flex min-h-17 items-center gap-4 border-t py-2.5">
					<span
						aria-hidden
						className="grid size-12 shrink-0 place-items-center rounded-lg border bg-muted text-primary"
					>
						<Icon className="size-6" />
					</span>
					<span className="text-lg leading-snug">
						<RichText id={text} />
					</span>
				</li>
			))}
		</ol>
	);
}
