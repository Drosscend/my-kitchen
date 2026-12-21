import { Form, Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { AuthShell } from '~/components/auth_shell';
import { TextField } from '~/components/form_field';
import { Button } from '~/components/ui/button';
import { FieldGroup } from '~/components/ui/field';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{ token: string }>;

export default function ResetPassword({ token }: PageProps) {
	return (
		<>
			<Head title="Nouveau mot de passe" />
			<AuthShell
				title="Nouveau mot de passe"
				footer={
					<Link route="session.create" className="font-medium text-primary hover:underline">
						Retour à la connexion
					</Link>
				}
			>
				<Form route="password.update">
					{({ errors, processing }) => (
						<FieldGroup>
							<input type="hidden" name="token" value={token} />

							<TextField
								label="Nouveau mot de passe (8 caractères minimum)"
								type="password"
								name="password"
								autoComplete="new-password"
								required
								error={errors.password}
							/>

							<TextField
								label="Confirmer le mot de passe"
								type="password"
								name="passwordConfirmation"
								autoComplete="new-password"
								required
								error={errors.passwordConfirmation}
							/>

							<Button type="submit" size="lg" disabled={processing} className="w-full">
								Enregistrer le mot de passe
							</Button>
						</FieldGroup>
					)}
				</Form>
			</AuthShell>
		</>
	);
}
