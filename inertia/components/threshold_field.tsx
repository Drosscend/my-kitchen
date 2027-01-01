import { Field } from '@ui-sdk/react/field';
import { useState } from 'react';
import { CatalogSelect } from '~/components/catalog_select';
import { FormField } from '~/components/form_field';
import { Input } from '~/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group';
import { type Ingredient } from '~/lib/catalog';
import { useQuantityFormat } from '~/lib/quantities';
import { countOfThreshold, packOfThreshold, thresholdOfCount, thresholdPacks } from '~/lib/threshold_packs';
import { useTranslate } from '~/lib/translate';

const BY_MEASURE = 'measure';

interface ThresholdFieldProps {
	ingredient: Ingredient;
	threshold: number;
	error?: string;
	onChange: (threshold: number) => void;
}

export function ThresholdField({ ingredient, threshold, error, onChange }: ThresholdFieldProps) {
	const t = useTranslate();
	const { packs: packsLabel, unitLabel } = useQuantityFormat();
	const [packs] = useState(() => thresholdPacks(ingredient));
	const [pack, setPack] = useState(() => packOfThreshold(threshold, packs));
	const [count, setCount] = useState(() => String(countOfThreshold(threshold, pack)));

	const input = {
		type: 'number',
		inputMode: 'decimal',
		min: 0,
		step: 'any',
		required: true,
		value: count,
		onChange: (event: { target: HTMLInputElement }) => {
			setCount(event.target.value);
			onChange(thresholdOfCount(Number(event.target.value), pack));
		},
	} as const;

	function countIn(value: string) {
		const next = packs[Number(value)] ?? null;
		setPack(next);
		setCount(String(countOfThreshold(threshold, next)));
	}

	return (
		<FormField label={t('inventory.low_stock_threshold')} error={error}>
			{packs.length === 0 ? (
				<InputGroup>
					<InputGroupInput {...input} className="tabular-nums" />
					<InputGroupAddon align="inline-end">{unitLabel(ingredient, threshold)}</InputGroupAddon>
				</InputGroup>
			) : (
				<div className="grid grid-cols-[1fr_2fr] gap-2">
					<Input {...input} className="h-11 text-center text-base tabular-nums md:text-base" />
					{/* Without its own field, the list would take the id of the input. */}
					<Field>
						<CatalogSelect
							ariaLabel={t('common.unit')}
							options={[
								...packs.map((option, index) => ({
									value: String(index),
									label: packsLabel({ ...option, quantity: thresholdOfCount(Number(count), option) }),
								})),
								{ value: BY_MEASURE, label: unitLabel({ unit: ingredient.unit, container: null }, threshold) },
							]}
							value={pack ? String(packs.indexOf(pack)) : BY_MEASURE}
							onValueChange={countIn}
							triggerClassName="h-11! w-full text-base"
						/>
					</Field>
				</div>
			)}
		</FormField>
	);
}
