import { Link, useRouter } from '@adonisjs/inertia/react';
import { Head, usePage } from '@inertiajs/react';
import { ArrowRightIcon } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { type Data } from '@generated/data';
import { Avatar } from '~/components/avatar';
import { CenteredCard } from '~/components/centered_card';
import { DeviceDrawing } from '~/components/device_drawing';
import { PublicLink } from '~/components/public_link';
import { ReadyPhoneDrawing } from '~/components/ready_phone_drawing';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';
import { dropSubscription } from '~/lib/use_push_subscription';
import { type InertiaProps } from '~/types';

interface PhoneCardProps {
	picture: ReactNode;
	title: string;
	text?: string;
	children: ReactNode;
}

function PhoneCard({ picture, title, text, children }: PhoneCardProps) {
	const t = useTranslate();

	return (
		<>
			{/* Umami reads the title of the tab, so it names nobody. */}
			<Head title={t('phone.connect')} />
			<CenteredCard>
				<div className="flex flex-col items-center gap-4 text-center">
					{picture}
					<h1 className="text-2xl leading-tight">{title}</h1>
					{text && <p className="text-base text-muted-foreground">{text}</p>}
				</div>
				<div className="mt-6 flex flex-col gap-3">{children}</div>
			</CenteredCard>
		</>
	);
}

type PageProps = InertiaProps<{
	token: string;
	account: Data.Identity.PhoneSignInCode | null;
	isSignedIn: boolean;
}>;

export default function ShowPhone({ token, account, isSignedIn }: PageProps) {
	const t = useTranslate();
	const router = useRouter();
	const { user } = usePage().props;
	const [isSending, setIsSending] = useState(false);

	async function signIn() {
		setIsSending(true);

		if (user && !isSignedIn) {
			// The browser would hand the notifications of this account to the next one.
			await dropSubscription();
		}

		router.visit({ route: 'phone.sign_in', routeParams: { token } }, { onFinish: () => setIsSending(false) });
	}

	if (!account) {
		return (
			<PhoneCard
				picture={<DeviceDrawing kind="phone" className="size-24" />}
				title={t('phone.invalid')}
				text={t('phone.invalid_advice')}
			>
				{user ? (
					<Button size="lg" render={<Link route="households.section" routeParams={{ section: 'inventory' }} />}>
						{t('phone.open')}
					</Button>
				) : (
					<Button variant="outline" size="lg" render={<Link route="session.create" />}>
						{t('phone.sign_in_otherwise')}
					</Button>
				)}
			</PhoneCard>
		);
	}

	const { name } = account;

	if (isSignedIn) {
		return (
			<PhoneCard picture={<ReadyPhoneDrawing />} title={t('phone.already', { name })}>
				<Button size="lg" disabled={isSending} onClick={signIn}>
					{t('phone.open')}
				</Button>
			</PhoneCard>
		);
	}

	if (user) {
		return (
			<PhoneCard
				picture={
					<span className="flex items-center gap-3.5">
						<Avatar name={user.avatar} className="size-18" />
						<ArrowRightIcon aria-hidden className="size-6 text-muted-foreground" />
						<Avatar name={account.avatar} className="size-18" />
					</span>
				}
				title={t('phone.switch_title', { current: user.name, name })}
			>
				<Button size="lg" disabled={isSending} onClick={signIn}>
					{t('phone.switch', { name })}
				</Button>
				<Button
					variant="outline"
					size="lg"
					render={<Link route="households.section" routeParams={{ section: 'inventory' }} />}
				>
					{t('phone.stay', { current: user.name })}
				</Button>
			</PhoneCard>
		);
	}

	return (
		<PhoneCard
			picture={<Avatar name={account.avatar} className="size-24" />}
			title={t('phone.confirm_title', { name })}
		>
			<Button size="lg" disabled={isSending} onClick={signIn}>
				{t('phone.confirm')}
			</Button>
			<Button variant="outline" size="lg" render={<PublicLink page="home" />}>
				{t('common.cancel')}
			</Button>
		</PhoneCard>
	);
}
