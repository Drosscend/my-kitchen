import { Link } from '@adonisjs/inertia/react';
import { Button } from '~/components/ui/button';
import { trackEvent } from '~/lib/track_event';
import { useTranslate } from '~/lib/translate';

export function SignupActions({ location }: { location: 'hero' | 'footer' }) {
	const t = useTranslate();

	return (
		<div className="flex flex-wrap gap-3">
			<Button
				size="lg"
				className="h-13 px-6 text-base"
				render={<Link route="new_account.create" />}
				onClick={() => trackEvent('signup-click', { location })}
			>
				{t('signup.create')}
			</Button>
			<Button
				variant="outline"
				size="lg"
				className="h-13 bg-card px-6 text-base"
				render={<Link route="session.create" />}
			>
				{t('signup.sign_in')}
			</Button>
		</div>
	);
}
