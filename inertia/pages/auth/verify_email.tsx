import { Form } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { AuthShell } from '~/components/auth_shell';
import { RichText } from '~/components/rich_text';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

export default function VerifyEmail({ user }: InertiaProps) {
	const t = useTranslate();

	return (
		<>
			<Head title={t('auth.verify.title')} />
			<AuthShell
				title={t('auth.verify.title')}
				footer={
					<Form route="session.destroy">
						<button type="submit" className="font-medium text-primary hover:underline">
							{t('common.sign_out')}
						</button>
					</Form>
				}
			>
				<p className="text-sm">
					<RichText id="auth.verify.sent" values={{ email: user?.email }} />
				</p>
				<Form route="verification.resend" className="mt-6">
					{({ processing }) => (
						<Button type="submit" variant="outline" size="lg" disabled={processing} className="w-full">
							{t('auth.verify.resend')}
						</Button>
					)}
				</Form>
			</AuthShell>
		</>
	);
}
