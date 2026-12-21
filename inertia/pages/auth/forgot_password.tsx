import { Form, Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { AuthShell } from '~/components/auth_shell';
import { TextField } from '~/components/form_field';
import { Button } from '~/components/ui/button';
import { FieldGroup } from '~/components/ui/field';

export default function ForgotPassword() {
	return (
		<>
			<Head title="Mot de passe oublié" />
			<AuthShell
				title="Mot de passe oublié"
				footer={
					<Link route="session.create" className="font-medium text-primary hover:underline">
						Retour à la connexion
					</Link>
				}
			>
				<Form route="password.email">
					{({ errors, processing }) => (
						<FieldGroup>
							<TextField
								label="Adresse e-mail du compte"
								type="email"
								name="email"
								autoComplete="email"
								required
								error={errors.email}
							/>

							<Button type="submit" size="lg" disabled={processing} className="w-full">
								Envoyer le lien de réinitialisation
							</Button>
						</FieldGroup>
					)}
				</Form>
			</AuthShell>
		</>
	);
}
