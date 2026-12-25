import { Form, Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { AuthShell } from '~/components/auth_shell';
import { TextField } from '~/components/form_field';
import { Button } from '~/components/ui/button';
import { FieldGroup } from '~/components/ui/field';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{ token: string }>;

export default function ResetPassword({ token }: PageProps) {
	const t = useTranslate();

	return (
		<>
			<Head title={t('auth.reset.title')} />
			<AuthShell
				title={t('auth.reset.title')}
				footer={
					<Link route="session.create" className="font-medium text-primary hover:underline">
						{t('auth.back_to_sign_in')}
					</Link>
				}
			>
				<Form route="password.update">
					{({ errors, processing }) => (
						<FieldGroup>
							<input type="hidden" name="token" value={token} />

							<TextField
								label={t('auth.new_password')}
								type="password"
								name="password"
								autoComplete="new-password"
								required
								error={errors.password}
							/>

							<TextField
								label={t('auth.confirm_password')}
								type="password"
								name="passwordConfirmation"
								autoComplete="new-password"
								required
								error={errors.passwordConfirmation}
							/>

							<Button type="submit" size="lg" disabled={processing} className="w-full">
								{t('auth.reset.submit')}
							</Button>
						</FieldGroup>
					)}
				</Form>
			</AuthShell>
		</>
	);
}
