import { Form, Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { AuthShell } from '~/components/auth_shell';
import { TextField } from '~/components/form_field';
import { GoogleSignIn } from '~/components/google_sign_in';
import { Button } from '~/components/ui/button';
import { FieldGroup } from '~/components/ui/field';
import { trackEvent } from '~/lib/track_event';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	canSignInWithGoogle: boolean;
}>;

export default function Login({ canSignInWithGoogle }: PageProps) {
	const t = useTranslate();

	return (
		<>
			<Head title={t('auth.sign_in.title')} />
			<AuthShell
				title={t('auth.sign_in.title')}
				footer={
					<>
						{t('auth.sign_in.no_account')}{' '}
						<Link
							route="new_account.create"
							className="font-medium text-primary hover:underline"
							onClick={() => trackEvent('signup-click', { location: 'login' })}
						>
							{t('common.sign_up')}
						</Link>
					</>
				}
			>
				{canSignInWithGoogle && <GoogleSignIn />}
				<Form route="session.store">
					{({ errors, processing }) => (
						<FieldGroup>
							<TextField
								label={t('common.email')}
								type="email"
								name="email"
								autoComplete="username"
								required
								error={errors.email}
							/>

							<TextField
								label={t('common.password')}
								type="password"
								name="password"
								autoComplete="current-password"
								required
								error={errors.password}
							/>

							<Button type="submit" size="lg" disabled={processing} className="w-full">
								{t('common.sign_in')}
							</Button>

							<Link
								route="password.forgot"
								className="text-center text-sm text-muted-foreground hover:text-primary hover:underline"
							>
								{t('auth.sign_in.forgot')}
							</Link>
						</FieldGroup>
					)}
				</Form>
			</AuthShell>
		</>
	);
}
