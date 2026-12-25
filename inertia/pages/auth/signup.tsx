import { Form, Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { client } from '~/client';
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

export default function Signup({ canSignInWithGoogle }: PageProps) {
	return (
		<>
			<Head title="Créer un compte" />
			<AuthShell
				title="Créer un compte"
				footer={
					<>
						Déjà un compte ?{' '}
						<Link route="session.create" className="font-medium text-primary hover:underline">
							Se connecter
						</Link>
					</>
				}
			>
				{canSignInWithGoogle && <GoogleSignIn />}
				<Form route="new_account.store" onStart={() => trackEvent('signup-submit')}>
					{({ errors, processing }) => (
						<FieldGroup>
							<TextField
								label="Prénom"
								type="text"
								name="name"
								autoComplete="given-name"
								required
								error={errors.name}
							/>

							<TextField
								label="Adresse e-mail"
								type="email"
								name="email"
								autoComplete="email"
								required
								error={errors.email}
							/>

							<TextField
								label="Mot de passe, 8 caractères ou plus"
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
								Créer mon compte
							</Button>

							<p className="text-center text-xs text-muted-foreground">
								En créant un compte, tu acceptes les{' '}
								<Link href={`${client.urlFor('legal.show')}#conditions`} className="underline hover:text-primary">
									conditions d'utilisation
								</Link>{' '}
								et la{' '}
								<Link href={`${client.urlFor('legal.show')}#confidentialite`} className="underline hover:text-primary">
									politique de confidentialité
								</Link>
								.
							</p>
						</FieldGroup>
					)}
				</Form>
			</AuthShell>
		</>
	);
}
