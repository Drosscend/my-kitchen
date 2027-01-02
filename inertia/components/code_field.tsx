import { OTPInput, OTPInputGroup, OTPInputSlot } from '@ui-sdk/react/otp-input';
import { type ComponentProps } from 'react';
import { FormField } from '~/components/form_field';

interface CodeFieldProps extends Omit<ComponentProps<typeof OTPInput>, 'children' | 'className'> {
	label: string;
	error?: string;
}

export function CodeField({ label, error, ...props }: CodeFieldProps) {
	return (
		<FormField label={label} error={error} className="*:data-[slot=field-label]:sr-only">
			<OTPInput name="code" {...props}>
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
	);
}
