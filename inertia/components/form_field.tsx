import { Field as FieldRoot, FieldError as FieldErrorPart, FieldLabel as FieldLabelPart } from '@ui-sdk/react/field';
import { type ComponentProps, type ReactNode } from 'react';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';

interface FormFieldProps {
	label: ReactNode;
	error?: string;
	className?: string;
	children: ReactNode;
}

/**
 * A control with its label and the error the server sent back for it. UI SDK
 * ties them together: the control inside needs no id nor aria attribute.
 */
export function FormField({ label, error, className, children }: FormFieldProps) {
	return (
		<FieldRoot invalid={Boolean(error)} render={<Field data-invalid={Boolean(error)} className={className} />}>
			<FieldLabelPart render={<FieldLabel />}>{label}</FieldLabelPart>
			{children}
			{error && (
				<FieldErrorPart match render={<FieldError />}>
					{error}
				</FieldErrorPart>
			)}
		</FieldRoot>
	);
}

export function TextField({
	label,
	error,
	className,
	...props
}: Omit<ComponentProps<typeof Input>, 'className'> & Omit<FormFieldProps, 'children'>) {
	return (
		<FormField label={label} error={error} className={className}>
			<Input {...props} className="[&[type=number]]:tabular-nums" />
		</FormField>
	);
}
