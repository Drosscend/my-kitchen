import { usePage } from '@inertiajs/react';
import { CalendarIcon } from 'lucide-react';
import { useRef, useState, useId } from 'react';
import { flushSync } from 'react-dom';
import { Chip } from '~/components/chip';
import { FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { dateIn } from '~/lib/expiry';
import { useTranslate } from '~/lib/translate';

type Duration = [unit: 'days' | 'weeks' | 'months' | 'years', count: number];

function durationsOf(state: string): Duration[] {
	if (state === 'frozen') {
		return [
			['months', 1],
			['months', 3],
			['months', 6],
		];
	}

	if (state === 'dry') {
		return [
			['months', 6],
			['years', 1],
			['years', 2],
		];
	}

	return [
		['days', 3],
		['weeks', 1],
		['weeks', 2],
	];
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
	const t = useTranslate();
	const [picking, setPicking] = useState(false);
	const dateInput = useRef<HTMLInputElement>(null);
	const errorId = useId();
	const { today } = usePage().props;

	const options = durationsOf(state).map(([unit, count]) => ({
		label: t(`expiry.durations.${unit}`, { count }),
		value: dateIn({ [unit]: count }, today),
	}));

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
					<Chip key={option.label} pressed={expiresOn === option.value} onPressedChange={() => choose(option.value)}>
						{option.label}
					</Chip>
				))}
			</div>
			<div className="grid grid-cols-2 gap-2">
				<Chip
					pressed={Boolean(expiresOn) && options.every(({ value }) => value !== expiresOn)}
					onPressedChange={pickDate}
				>
					<CalendarIcon data-icon="inline-start" />
					{t('expiry.choose_date')}
				</Chip>
				<Chip pressed={expiresOn === null} onPressedChange={() => choose(null)}>
					{t('expiry.no_date')}
				</Chip>
			</div>
			{picking && (
				<Input
					ref={dateInput}
					type="date"
					aria-label={t('expiry.exact_date')}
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
