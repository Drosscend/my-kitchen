import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { InputGroup, InputGroupInput } from '~/components/ui/input-group';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { typedSize, type AmountChoice } from '~/lib/amount_choice';
import { useTranslate } from '~/lib/translate';

const UNITS = { g: ['g', 'kg'], mL: ['mL', 'L'] } as const;

interface KeypadSizeFieldProps {
	choice: AmountChoice;
	onChange: (choice: AmountChoice) => void;
}

/**
 * The keypad of a phone has no letters: the unit is chosen beside the number. Give it another key when the size changes
 * from outside.
 */
export function KeypadSizeField({ choice, onChange }: KeypadSizeFieldProps) {
	const t = useTranslate();
	const { locale } = usePage().props;
	const [small, large] = UNITS[choice.sizeUnit];
	const isLarge = choice.size !== null && choice.size >= 1000;
	const [unit, setUnit] = useState<string>(isLarge ? large : small);

	const [number, setNumber] = useState(() =>
		choice.size === null
			? ''
			: (choice.size / (isLarge ? 1000 : 1)).toLocaleString(locale, { maximumFractionDigits: 6, useGrouping: false }),
	);

	function change(nextNumber: string, nextUnit: string) {
		setNumber(nextNumber);
		setUnit(nextUnit);
		const typed = typedSize(`${nextNumber} ${nextUnit}`, choice.sizeUnit);

		if (typed) {
			onChange({ ...choice, ...typed });
		} else if (!nextNumber.trim() && choice.kind !== 'loose') {
			onChange({ ...choice, size: null });
		}
	}

	return (
		<InputGroup className="h-11 overflow-hidden bg-card">
			<InputGroupInput
				inputMode="decimal"
				disabled={choice.kind === 'piece'}
				aria-label={t('inventory.amount.size')}
				value={number}
				onFocus={(event) => event.target.select()}
				onChange={(event) => change(event.target.value, unit)}
				className="px-1.5 text-center text-base tabular-nums md:text-base"
			/>
			{choice.kind !== 'piece' && (
				<ToggleGroup
					spacing={0}
					aria-label={t('common.unit')}
					value={[unit]}
					onValueChange={([next]) => next && change(number, next)}
					className="h-full shrink-0 self-stretch"
				>
					{[small, large].map((option) => (
						<ToggleGroupItem
							key={option}
							value={option}
							className="h-full min-w-8 rounded-none! px-1.5 text-muted-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground"
						>
							{t(`catalog.units.${option}`)}
						</ToggleGroupItem>
					))}
				</ToggleGroup>
			)}
		</InputGroup>
	);
}
