import { Form, type FormRef } from '@adonisjs/inertia/react';
import { createOTPInputController, OTPInput, OTPInputGroup, OTPInputSlot } from '@ui-sdk/react/otp-input';
import { ScanQrCodeIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { FormField } from '~/components/form_field';
import { Button } from '~/components/ui/button';
import { readSessionCode } from '~/lib/session_code_photo';
import { useTranslate } from '~/lib/translate';

export function JoinSessionForm() {
	const t = useTranslate();
	const form = useRef<FormRef<{ code: string }>>(null);
	const photo = useRef<HTMLInputElement>(null);
	const [codeInput] = useState(() => createOTPInputController());

	async function scan(file: File) {
		const code = await readSessionCode(file).catch(() => null);

		if (!code) {
			form.current?.setError('code', t('cooking.join.no_code'));
		} else if (!codeInput.setValue(code)) {
			form.current?.submit();
		}
	}

	return (
		<Form ref={form} route="cooking.join.store" className="flex w-full flex-col gap-6">
			{({ errors, clearErrors }) => (
				<>
					<FormField label={t('cooking.join.code')} error={errors.code} className="*:data-[slot=field-label]:sr-only">
						<OTPInput
							name="code"
							controller={codeInput}
							autoComplete="off"
							onValueChange={() => clearErrors('code')}
							onValueCommit={() => form.current?.submit()}
						>
							<OTPInputGroup className="grid grid-cols-6 gap-2.5">
								{[0, 1, 2, 3, 4, 5].map((index) => (
									<OTPInputSlot
										key={index}
										index={index}
										className="relative flex h-13 items-center justify-center border-b-2 border-input text-3xl font-extrabold tabular-nums group-data-[invalid=true]/field:border-destructive data-active:border-primary data-fake-caret:after:h-7 data-fake-caret:after:w-0.5 data-fake-caret:after:rounded-full data-fake-caret:after:bg-primary motion-safe:data-fake-caret:after:animate-caret-blink"
									/>
								))}
							</OTPInputGroup>
						</OTPInput>
					</FormField>
					<Button size="lg" variant="outline" className="pointer-fine:hidden" onClick={() => photo.current?.click()}>
						<ScanQrCodeIcon data-icon="inline-start" />
						{t('cooking.join.scan')}
					</Button>
					{/* Chrome on Android offers no camera to a field that takes nothing but pictures, hence the PDF. */}
					<input
						ref={photo}
						type="file"
						accept="image/jpeg,image/png,image/webp,application/pdf"
						className="hidden"
						aria-label={t('cooking.join.scan')}
						onChange={(event) => {
							const [file] = event.target.files ?? [];
							event.target.value = '';

							if (file) {
								void scan(file);
							}
						}}
					/>
				</>
			)}
		</Form>
	);
}
