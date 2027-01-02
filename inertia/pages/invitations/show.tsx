import { Form, Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { type Data } from '@generated/data';
import { AuthShell } from '~/components/auth_shell';
import { PublicLink } from '~/components/public_link';
import { RichText } from '~/components/rich_text';
import { Button } from '~/components/ui/button';
import { useDateFormat } from '~/lib/dates';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	token: string;
	status: 'expired' | 'guest' | 'unverified' | 'member' | 'invited';
	invitation: Data.Households.Invitation | null;
}>;

export default function ShowInvitation({ token, status, invitation }: PageProps) {
	const t = useTranslate();
	const date = useDateFormat();

	if (!invitation) {
		return (
			<>
				<Head title={t('invitations.expired.title')} />
				<AuthShell title={t('invitations.expired.title')}>
					<p className="text-sm">{t('invitations.expired.text')}</p>
					<Button size="lg" className="mt-6 w-full" render={<PublicLink page="home" />}>
						{t('common.back_home')}
					</Button>
				</AuthShell>
			</>
		);
	}

	return (
		<>
			<Head title={t('invitations.join_household', { household: invitation.householdName })} />
			<AuthShell
				title={t('invitations.join_household', { household: invitation.householdName })}
				footer={t('invitations.valid_until', { day: date.longDay(invitation.expiresAt) })}
			>
				<p className="text-sm">
					<RichText id="invitations.text" values={{ inviter: invitation.inviterName }} />
				</p>

				<div className="mt-6 flex flex-col gap-3">
					{status === 'guest' && (
						<>
							<Button size="lg" render={<Link route="new_account.create" />}>
								{t('common.sign_up')}
							</Button>
							<Button variant="outline" size="lg" render={<Link route="session.create" />}>
								{t('signup.sign_in')}
							</Button>
						</>
					)}

					{status === 'unverified' && (
						<>
							<p className="text-sm text-muted-foreground">{t('invitations.verify')}</p>
							<Button size="lg" render={<Link route="verification.notice" />}>
								{t('invitations.verify_action')}
							</Button>
						</>
					)}

					{status === 'member' && (
						<>
							<p className="text-sm text-muted-foreground">{t('invitations.already_member')}</p>
							<Button
								size="lg"
								render={<Link route="inventory.index" routeParams={{ household: invitation.householdId }} />}
							>
								{t('invitations.open')}
							</Button>
						</>
					)}

					{status === 'invited' && (
						<>
							<Form route="invitations.accept" routeParams={{ token }}>
								{({ processing }) => (
									<Button type="submit" size="lg" disabled={processing} className="w-full">
										{t('invitations.join')}
									</Button>
								)}
							</Form>
							<Button variant="outline" size="lg" render={<PublicLink page="home" />}>
								{t('invitations.later')}
							</Button>
						</>
					)}
				</div>
			</AuthShell>
		</>
	);
}
