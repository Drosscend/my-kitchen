import { Form } from '@adonisjs/inertia/react';
import { useState } from 'react';
import { AmountField } from '~/components/amount_field';
import { EditActions, type EditFormProps } from '~/components/edit_actions';
import { ExpiryChoice } from '~/components/expiry_choice';
import { Field, FieldTitle } from '~/components/ui/field';
import { amountOfChoice, choiceOf, isSameChoice } from '~/lib/amount_choice';
import { type Catalog } from '~/lib/catalog';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { VISIT_OPTIONS } from '~/lib/use_ingredient_actions';

export function StockForm({
	ingredient,
	formId,
	onDirtyChange,
	onCancel,
	onSaved,
	catalog,
}: EditFormProps & { catalog: Catalog }) {
	const household = useHousehold();
	const t = useTranslate();

	const [initial] = useState(() =>
		choiceOf(
			ingredient.lastAmount ?? {
				quantity: ingredient.unit === 'piece' ? 1 : 500,
				unit: ingredient.unit,
				container: ingredient.container,
				size: null,
			},
		),
	);

	const [choice, setChoice] = useState(initial);

	const [expiresOn, setExpiresOn] = useState<string | null | undefined>(
		ingredient.state === 'fresh' ? undefined : null,
	);

	return (
		<Form
			id={formId}
			route="inventory.batches.store"
			routeParams={{ household: household.id, id: ingredient.id }}
			options={VISIT_OPTIONS}
			transform={() => ({ ...amountOfChoice(choice), expiresOn })}
			onSuccess={(page) => page.flash.error || onSaved()}
			className="flex flex-col gap-5"
		>
			{({ errors, processing }) => (
				<>
					<AmountField
						choice={choice}
						catalog={catalog}
						measure={ingredient.quantity > 0 && ingredient.unit !== 'piece' ? ingredient.unit : null}
						error={errors.quantity}
						onChange={(next) => {
							setChoice(next);
							onDirtyChange(!isSameChoice(next, initial));
						}}
					/>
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
					<EditActions disabled={processing} onCancel={onCancel} />
				</>
			)}
		</Form>
	);
}
