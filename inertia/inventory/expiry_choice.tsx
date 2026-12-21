import { usePage } from '@inertiajs/react';
import { CalendarIcon } from 'lucide-react';
import { type ComponentProps, useRef, useState, useId } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '~/components/ui/button';
import { FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { dateIn } from '~/inventory/expiry';

function durations(state: string, today: string) {
	if (state === 'frozen') {
		return [
			{ label: '1 mois', value: dateIn({ months: 1 }, today) },
			{ label: '3 mois', value: dateIn({ months: 3 }, today) },
			{ label: '6 mois', value: dateIn({ months: 6 }, today) },
		];
	}

	if (state === 'dry') {
		return [
			{ label: '6 mois', value: dateIn({ months: 6 }, today) },
			{ label: '1 an', value: dateIn({ years: 1 }, today) },
			{ label: '2 ans', value: dateIn({ years: 2 }, today) },
		];
	}

	return [
		{ label: '3 jours', value: dateIn({ days: 3 }, today) },
		{ label: '1 semaine', value: dateIn({ weeks: 1 }, today) },
		{ label: '2 semaines', value: dateIn({ weeks: 2 }, today) },
	];
}

function Chip(props: ComponentProps<typeof Button>) {
	return (
		<Button
			variant="outline"
			size="lg"
			className="rounded-full border-input bg-card font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
			{...props}
		/>
	);
}

interface ExpiryChoiceProps {
	label: string;
	state: string;
	error?: string;
	/**
	 * Undefined until chosen, null for no date.
	 */
	expiresOn: string | null | undefined;
	onChange: (expiresOn: string | null) => void;
}

export function ExpiryChoice({ label, state, error, expiresOn, onChange }: ExpiryChoiceProps) {
	const [picking, setPicking] = useState(false);
	const dateInput = useRef<HTMLInputElement>(null);
	const errorId = useId();
	const { today } = usePage().props;
	const options = durations(state, today);

	function choose(value: string | null) {
		setPicking(false);
		onChange(value);
	}

	function pickDate() {
		flushSync(() => setPicking(true));
		dateInput.current?.showPicker();
	}

	return (
		<fieldset aria-label={label} aria-describedby={error && errorId} className="flex min-w-0 flex-col gap-2">
			<div className="grid grid-cols-3 gap-2">
				{options.map((option) => (
					<Chip key={option.label} aria-pressed={expiresOn === option.value} onClick={() => choose(option.value)}>
						{option.label}
					</Chip>
				))}
			</div>
			<div className="grid grid-cols-2 gap-2">
				<Chip aria-pressed={Boolean(expiresOn) && options.every(({ value }) => value !== expiresOn)} onClick={pickDate}>
					<CalendarIcon data-icon="inline-start" />
					Choisir une date
				</Chip>
				<Chip aria-pressed={expiresOn === null} onClick={() => choose(null)}>
					Sans date
				</Chip>
			</div>
			{picking && (
				<Input
					ref={dateInput}
					type="date"
					aria-label="Date exacte"
					defaultValue={expiresOn ?? ''}
					onChange={(event) => {
						// A year typed on a keyboard goes through 0002, 0020 and 0202.
						if (event.target.value > '2000') {
							onChange(event.target.value);
						}
					}}
				/>
			)}
			{error && <FieldError id={errorId}>{error}</FieldError>}
		</fieldset>
	);
}
