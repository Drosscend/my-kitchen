import { Form, Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { AuthShell } from '~/components/auth_shell';
import { TextField } from '~/components/form_field';
import { Button } from '~/components/ui/button';
import { FieldGroup } from '~/components/ui/field';
import { useTranslate } from '~/lib/translate';

export default function ForgotPassword() {
	const t = useTranslate();

	return (
		<>
			<Head title={t('auth.forgot.title')} />
			<AuthShell
				title={t('auth.forgot.title')}
				footer={
					<Link route="session.create" className="font-medium text-primary hover:underline">
						{t('auth.back_to_sign_in')}
					</Link>
				}
			>
				<Form route="password.email">
					{({ errors, processing }) => (
						<FieldGroup>
							<TextField
								label={t('auth.forgot.email')}
								type="email"
								name="email"
								autoComplete="email"
								required
								error={errors.email}
							/>

							<Button type="submit" size="lg" disabled={processing} className="w-full">
								{t('auth.forgot.submit')}
							</Button>
						</FieldGroup>
					)}
				</Form>
			</AuthShell>
		</>
	);
}
