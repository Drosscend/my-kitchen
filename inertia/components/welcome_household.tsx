import { Form } from '@adonisjs/inertia/react';
import { LinkIcon } from 'lucide-react';
import { useState } from 'react';
import { type Data } from '@generated/data';
import { TextField } from '~/components/form_field';
import { HouseholdMembers } from '~/components/household_members';
import { InvitationLink } from '~/components/invite_member_dialog';
import { Button } from '~/components/ui/button';
import { WelcomeDone, WelcomeStep } from '~/components/welcome_step';
import { useTranslate } from '~/lib/translate';

function scrollToLink(link: HTMLDivElement | null) {
	link?.scrollIntoView({ block: 'center' });
}

interface WelcomeHouseholdProps {
	household: Data.Households.HouseholdOverview;
	invitationLink?: string;
}

export function WelcomeHousehold({ household, invitationLink }: WelcomeHouseholdProps) {
	const t = useTranslate();
	const [isSent, setSent] = useState(false);
	const routeParams = { household: household.id };
	const options = { preserveScroll: true, preserveState: true };

	return (
		<WelcomeStep
			title={t('welcome.household.title')}
			lead="welcome.household.lead"
			tips={household.invitations.length === 0 ? ['welcome.household.tip_later'] : []}
			scene={
				<div inert>
					<HouseholdMembers household={{ ...household, canManage: false }} />
				</div>
			}
		>
			<div className="flex max-w-120 flex-col gap-3">
				<Form
					route="households.invitations.store"
					routeParams={routeParams}
					errorBag="invitation"
					options={options}
					resetOnSuccess
					onSuccess={(page) => setSent(!page.flash.error)}
					onError={() => setSent(false)}
					className="flex items-start gap-2"
				>
					{({ errors, processing }) => (
						<>
							<TextField
								type="email"
								name="email"
								label={<span className="sr-only">{t('welcome.household.email')}</span>}
								placeholder={t('welcome.household.email')}
								autoComplete="off"
								required
								error={errors.email}
								className="flex-1 gap-0 [&_input]:h-12 [&_input]:bg-card"
							/>
							<Button type="submit" variant="outline" size="lg" disabled={processing}>
								{t('welcome.household.invite')}
							</Button>
						</>
					)}
				</Form>
				{isSent && !invitationLink && <WelcomeDone>{t('welcome.household.sent')}</WelcomeDone>}
				{invitationLink ? (
					<div ref={scrollToLink}>
						<InvitationLink url={invitationLink} />
					</div>
				) : (
					<Form route="households.invitation_links.store" routeParams={routeParams} options={options}>
						{({ processing }) => (
							<Button type="submit" variant="outline" size="lg" disabled={processing} className="w-full">
								<LinkIcon data-icon="inline-start" />
								{t('welcome.household.link')}
							</Button>
						)}
					</Form>
				)}
			</div>
		</WelcomeStep>
	);
}
