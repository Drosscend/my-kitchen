import { Link } from '@adonisjs/inertia/react';
import { Button } from '~/components/ui/button';
import { trackEvent } from '~/lib/track_event';

export function SignupActions({ location }: { location: 'hero' | 'footer' }) {
	return (
		<div className="flex flex-wrap gap-3">
			<Button
				size="lg"
				className="h-13 px-6 text-base"
				render={<Link route="new_account.create" />}
				onClick={() => trackEvent('signup-click', { location })}
			>
				Créer mon garde-manger
			</Button>
			<Button
				variant="outline"
				size="lg"
				className="h-13 bg-card px-6 text-base"
				render={<Link route="session.create" />}
			>
				J'ai déjà un compte
			</Button>
		</div>
	);
}
