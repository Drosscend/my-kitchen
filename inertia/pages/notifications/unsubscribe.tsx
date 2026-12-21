import { Form, Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { AuthShell } from '~/components/auth_shell';
import { Button } from '~/components/ui/button';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{ token: string; isSubscribed: boolean }>;

export default function Unsubscribe({ token, isSubscribed }: PageProps) {
	if (!isSubscribed) {
		return (
			<>
				<Head title="Désabonnement confirmé" />
				<AuthShell title="Désabonnement confirmé">
					<p className="text-sm">Tu ne recevras plus les péremptions du matin par e-mail.</p>
					<Button nativeButton={false} size="lg" className="mt-6 w-full" render={<Link route="home" />}>
						Retour à l'accueil
					</Button>
				</AuthShell>
			</>
		);
	}

	return (
		<>
			<Head title="Se désabonner" />
			<AuthShell title="Ne plus recevoir les péremptions du matin par e-mail ?">
				<Form route="notifications.unsubscribe" routeParams={{ token }}>
					{({ processing }) => (
						<Button type="submit" size="lg" disabled={processing} className="w-full">
							Me désabonner
						</Button>
					)}
				</Form>
			</AuthShell>
		</>
	);
}
