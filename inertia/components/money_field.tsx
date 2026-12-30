import { FormField } from '~/components/form_field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group';

export function MoneyField({
	label,
	value,
	symbol,
	error,
	onChange,
}: {
	label: string;
	value: string;
	symbol: string;
	error?: string;
	onChange: (value: string) => void;
}) {
	return (
		<FormField label={label} error={error}>
			<InputGroup className="h-12">
				<InputGroupInput
					inputMode="decimal"
					autoComplete="off"
					value={value}
					onChange={(event) => onChange(event.target.value)}
					className="text-lg tabular-nums"
				/>
				<InputGroupAddon align="inline-end">{symbol}</InputGroupAddon>
			</InputGroup>
		</FormField>
	);
}
