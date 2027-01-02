import { Form, type FormRef } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { createOTPInputController } from '@ui-sdk/react/otp-input';
import { useRef, useState } from 'react';
import { AuthShell } from '~/components/auth_shell';
import { CodeField } from '~/components/code_field';
import { TextField } from '~/components/form_field';
import { RichText } from '~/components/rich_text';
import { Button } from '~/components/ui/button';
import { FieldError } from '~/components/ui/field';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

export default function VerifyEmail({ email }: InertiaProps<{ email: string }>) {
	const t = useTranslate();
	const [codeInput] = useState(() => createOTPInputController());
	const form = useRef<FormRef<{ code: string }>>(null);
	const [isCorrecting, setCorrecting] = useState(false);

	return (
		<>
			<Head title={t('auth.verify.title')} />
			<AuthShell
				title={t(isCorrecting ? 'auth.verify.correct' : 'auth.verify.title')}
				footer={
					<Form route="session.destroy">
						<button type="submit" className="font-medium text-primary hover:underline">
							{t('common.sign_out')}
						</button>
					</Form>
				}
			>
				{isCorrecting ? (
					<Form
						route="verification.send"
						onSuccess={(page) => setCorrecting(Boolean(page.flash.error))}
						className="flex flex-col gap-5"
					>
						{({ errors, processing }) => (
							<>
								<TextField
									label={t('common.email')}
									type="email"
									name="email"
									defaultValue={email}
									autoComplete="email"
									autoFocus
									required
									error={errors.email}
								/>
								<div className="flex gap-2 *:flex-1">
									<Button variant="outline" size="lg" onClick={() => setCorrecting(false)}>
										{t('common.cancel')}
									</Button>
									<Button type="submit" size="lg" disabled={processing}>
										{t('auth.verify.send')}
									</Button>
								</div>
							</>
						)}
					</Form>
				) : (
					<div className="flex flex-col gap-4">
						<p className="text-base wrap-anywhere">
							<RichText id="auth.verify.sent" values={{ email }} />
						</p>
						<Form
							ref={form}
							route="verification.enter"
							options={{ replace: true }}
							onError={() => {
								codeInput.clear();
								codeInput.focus();
							}}
						>
							{({ errors, clearErrors }) => (
								<CodeField
									label={t('auth.verify.code')}
									error={errors.code}
									controller={codeInput}
									autoFocus
									onValueChange={(code) => code && clearErrors('code')}
									onValueCommit={() => form.current?.submit()}
								/>
							)}
						</Form>
						<div className="flex flex-wrap justify-between gap-x-5">
							<Form route="verification.send">
								{({ errors, processing }) => (
									<>
										<input type="hidden" name="email" value={email} />
										<Button type="submit" variant="link" disabled={processing} className="px-0">
											{t('auth.verify.resend')}
										</Button>
										{errors.email && <FieldError>{errors.email}</FieldError>}
									</>
								)}
							</Form>
							<Button variant="link" onClick={() => setCorrecting(true)} className="px-0">
								{t('auth.verify.change')}
							</Button>
						</div>
					</div>
				)}
			</AuthShell>
		</>
	);
}
