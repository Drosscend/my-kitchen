import { Head } from '@inertiajs/react';
import { AuthShell } from '~/components/auth_shell';

export default function ConnectionError() {
	return (
		<>
			<Head title="Connexion impossible" />
			<AuthShell title="Connexion impossible">
				<p className="text-sm">
					L'assistant n'a pas pu être relié à Mon Garde-Manger. Relance la connexion depuis l'assistant.
				</p>
			</AuthShell>
		</>
	);
}
