import { CheckIcon } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { type Ingredient } from '~/lib/catalog';
import { useTranslate } from '~/lib/translate';

export interface EditFormProps {
	ingredient: Ingredient;
	formId: string;
	onDirtyChange: (isDirty: boolean) => void;
	onCancel: () => void;
	onSaved: () => void;
}

export function EditActions({ disabled, onCancel }: { disabled: boolean; onCancel: () => void }) {
	const t = useTranslate();

	return (
		<div className="grid grid-cols-[2fr_3fr] gap-2.5">
			<Button variant="outline" size="lg" onClick={onCancel}>
				{t('common.cancel')}
			</Button>
			<Button type="submit" size="lg" disabled={disabled}>
				<CheckIcon data-icon="inline-start" />
				{t('common.save')}
			</Button>
		</div>
	);
}
