import { MinusIcon, PlusIcon } from 'lucide-react';
import { useId } from 'react';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';

interface CountStepperProps {
	label: string;
	value: number;
	min?: number;
	onChange: (value: number) => void;
}

export function CountStepper({ label, value, min = 1, onChange }: CountStepperProps) {
	const t = useTranslate();
	const id = useId();

	return (
		<div className="flex items-center justify-between gap-2">
			<span
				id={id}
				className="text-sm text-muted-foreground in-data-taking-out:text-base in-data-taking-out:font-semibold in-data-taking-out:text-foreground"
			>
				{label}
			</span>
			<fieldset aria-labelledby={id} className="flex min-w-0 items-center rounded-full border bg-background">
				<Button
					variant="ghost"
					size="icon-sm"
					className="rounded-full in-data-taking-out:size-11"
					aria-label={t('common.fewer')}
					disabled={value <= min}
					onClick={() => onChange(value - 1)}
				>
					<MinusIcon />
				</Button>
				<span className="w-6 text-center text-sm font-bold tabular-nums">{value}</span>
				<Button
					variant="ghost"
					size="icon-sm"
					className="rounded-full in-data-taking-out:size-11"
					aria-label={t('common.more')}
					disabled={value >= 100}
					onClick={() => onChange(value + 1)}
				>
					<PlusIcon />
				</Button>
			</fieldset>
		</div>
	);
}
