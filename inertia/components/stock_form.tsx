import { Form } from '@adonisjs/inertia/react';
import { useState } from 'react';
import { EditActions, type EditFormProps } from '~/components/edit_actions';
import { ExpiryChoice } from '~/components/expiry_choice';
import { FormField } from '~/components/form_field';
import { Field, FieldTitle } from '~/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { VISIT_OPTIONS } from '~/lib/use_ingredient_actions';

export function StockForm({ ingredient, formId, onDirtyChange, onCancel, onSaved }: EditFormProps) {
	const household = useHousehold();
	const t = useTranslate();
	const [quantity, setQuantity] = useState('');

	const [expiresOn, setExpiresOn] = useState<string | null | undefined>(
		ingredient.state === 'fresh' ? undefined : null,
	);

	return (
		<Form
			id={formId}
			route="inventory.batches.store"
			routeParams={{ household: household.id, id: ingredient.id }}
			options={VISIT_OPTIONS}
			transform={() => ({ quantity, expiresOn })}
			onSuccess={(page) => page.flash.error || onSaved()}
			className="flex flex-col gap-5"
		>
			{({ errors, processing }) => (
				<>
					<FormField label={t('common.quantity')} error={errors.quantity}>
						<InputGroup>
							<InputGroupInput
								type="number"
								inputMode="decimal"
								min={0}
								step="any"
								required
								value={quantity}
								onChange={(event) => {
									setQuantity(event.target.value);
									onDirtyChange(event.target.value !== '');
								}}
								className="tabular-nums"
							/>
							<InputGroupAddon align="inline-end">
								{t(`catalog.units.${ingredient.unit}`, { count: Number(quantity) })}
							</InputGroupAddon>
						</InputGroup>
					</FormField>
					<Field data-invalid={Boolean(errors.expiresOn)}>
						<FieldTitle>{t('expiry.label')}</FieldTitle>
						<ExpiryChoice
							label={t('expiry.label')}
							state={ingredient.state}
							error={errors.expiresOn}
							expiresOn={expiresOn}
							onChange={setExpiresOn}
						/>
					</Field>
					<EditActions disabled={processing || quantity === ''} onCancel={onCancel} />
				</>
			)}
		</Form>
	);
}
