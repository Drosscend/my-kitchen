import { Form, Link } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { AuthShell } from '~/components/auth_shell';
import { TextField } from '~/components/form_field';
import { GoogleSignIn } from '~/components/google_sign_in';
import { PublicLink } from '~/components/public_link';
import { RichText } from '~/components/rich_text';
import { Button } from '~/components/ui/button';
import { FieldGroup } from '~/components/ui/field';
import { browserTimeZone } from '~/lib/dates';
import { trackEvent } from '~/lib/track_event';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	canSignInWithGoogle: boolean;
}>;

export default function Signup({ canSignInWithGoogle }: PageProps) {
	const t = useTranslate();

	return (
		<>
			<Head title={t('common.sign_up')} />
			<AuthShell
				title={t('common.sign_up')}
				footer={
					<>
						{t('auth.sign_up.has_account')}{' '}
						<Link route="session.create" className="font-medium text-primary hover:underline">
							{t('common.sign_in')}
						</Link>
					</>
				}
			>
				{canSignInWithGoogle && <GoogleSignIn />}
				<Form route="new_account.store" onStart={() => trackEvent('signup-submit')}>
					{({ errors, processing }) => (
						<FieldGroup>
							<input type="hidden" name="timeZone" value={browserTimeZone()} />
							<TextField
								label={t('common.first_name')}
								type="text"
								name="name"
								autoComplete="given-name"
								required
								error={errors.name}
							/>

							<TextField
								label={t('common.email')}
								type="email"
								name="email"
								autoComplete="email"
								required
								error={errors.email}
							/>

							<TextField
								label={t('auth.password_rule')}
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
								{t('auth.sign_up.submit')}
							</Button>

							<p className="text-center text-xs text-muted-foreground">
								<RichText
									id="auth.sign_up.agreement"
									values={{
										terms: (chunks) => (
											<PublicLink page="legal.show" hash="#conditions" className="underline hover:text-primary">
												{chunks}
											</PublicLink>
										),
										privacy: (chunks) => (
											<PublicLink page="legal.show" hash="#confidentialite" className="underline hover:text-primary">
												{chunks}
											</PublicLink>
										),
									}}
								/>
							</p>
						</FieldGroup>
					)}
				</Form>
			</AuthShell>
		</>
	);
}
