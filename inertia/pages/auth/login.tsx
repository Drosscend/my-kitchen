import { Form, Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { AuthShell } from '~/components/auth_shell';
import { TextField } from '~/components/form_field';
import { GoogleSignIn } from '~/components/google_sign_in';
import { Button } from '~/components/ui/button';
import { FieldGroup } from '~/components/ui/field';
import { trackEvent } from '~/lib/track_event';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	canSignInWithGoogle: boolean;
}>;

export default function Login({ canSignInWithGoogle }: PageProps) {
	return (
		<>
			<Head title="Connexion" />
			<AuthShell
				title="Connexion"
				footer={
					<>
						Pas encore de compte ?{' '}
						<Link
							route="new_account.create"
							className="font-medium text-primary hover:underline"
							onClick={() => trackEvent('signup-click', { location: 'login' })}
						>
							Créer un compte
						</Link>
					</>
				}
			>
				{canSignInWithGoogle && <GoogleSignIn />}
				<Form route="session.store">
					{({ errors, processing }) => (
						<FieldGroup>
							<TextField
								label="Adresse e-mail"
								type="email"
								name="email"
								autoComplete="username"
								required
								error={errors.email}
							/>

							<TextField
								label="Mot de passe"
								type="password"
								name="password"
								autoComplete="current-password"
								required
								error={errors.password}
							/>

							<Button type="submit" size="lg" disabled={processing} className="w-full">
								Se connecter
							</Button>

							<Link
								route="password.forgot"
								className="text-center text-sm text-muted-foreground hover:text-primary hover:underline"
							>
								Mot de passe oublié ?
							</Link>
						</FieldGroup>
					)}
				</Form>
			</AuthShell>
		</>
	);
}
