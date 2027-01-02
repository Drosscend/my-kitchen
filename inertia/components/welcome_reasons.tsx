import { CategoryMark } from '~/components/category_mark';
import { Checkbox } from '~/components/ui/checkbox';
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from '~/components/ui/field';
import { WelcomeStep } from '~/components/welcome_step';
import { useTranslate } from '~/lib/translate';

export const EXPLANATIONS = ['pantry', 'shopping', 'recipe', 'prices'] as const;

export type Explanation = (typeof EXPLANATIONS)[number];

const DRAWINGS = { pantry: 'fruits', shopping: 'dairy', recipe: 'starches', prices: 'drinks' } as const;

interface WelcomeReasonsProps {
	firstName: string;
	reasons: Explanation[];
	onChange: (reasons: Explanation[]) => void;
}

export function WelcomeReasons({ firstName, reasons, onChange }: WelcomeReasonsProps) {
	const t = useTranslate();
	const title = t('welcome.reasons.title', { name: firstName });

	return (
		<WelcomeStep title={title} lead="welcome.reasons.lead">
			<fieldset aria-label={title} className="grid gap-3 md:grid-cols-2 md:gap-4">
				{EXPLANATIONS.map((reason) => (
					<FieldLabel
						key={reason}
						htmlFor={`reason-${reason}`}
						className="cursor-pointer bg-card has-data-checked:border-primary has-data-checked:bg-note-low has-[>[data-slot=field]]:rounded-xl"
					>
						<Field
							orientation="horizontal"
							className="min-h-20 has-[>[data-slot=field-content]]:items-center md:min-h-25"
						>
							<CategoryMark category={DRAWINGS[reason]} className="size-10" />
							<FieldContent>
								<FieldTitle className="text-base font-bold">{t(`welcome.reasons.${reason}`)}</FieldTitle>
								<FieldDescription className="text-base leading-snug">
									{t(`welcome.reasons.${reason}_why`)}
								</FieldDescription>
							</FieldContent>
							<Checkbox
								id={`reason-${reason}`}
								checked={reasons.includes(reason)}
								onCheckedChange={(isChosen) =>
									onChange(isChosen ? [...reasons, reason] : reasons.filter((other) => other !== reason))
								}
								className="size-6"
							/>
						</Field>
					</FieldLabel>
				))}
			</fieldset>
		</WelcomeStep>
	);
}
