import { usePage } from '@inertiajs/react';
import { ArrowRightLeftIcon, ScaleIcon } from 'lucide-react';
import { useState } from 'react';
import { CatalogSelect } from '~/components/catalog_select';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { Input } from '~/components/ui/input';
import { useTranslate } from '~/lib/translate';
import {
	CONVERSION_UNIT_VALUES,
	convert,
	INGREDIENT_DENSITIES,
	needsDensity,
	type ConversionUnit,
} from '~/lib/unit_conversion';

function fractionDigits(value: number) {
	if (Math.abs(value) >= 100) {
		return 1;
	}

	if (Math.abs(value) >= 1) {
		return 2;
	}

	return 3;
}

function formatResult(value: number, locale: string) {
	if (Number.isInteger(value)) {
		return String(value);
	}

	return value.toLocaleString(locale, {
		maximumFractionDigits: fractionDigits(value),
		useGrouping: false,
	});
}

function UnitSelect({
	value,
	onChange,
	label,
}: {
	value: ConversionUnit;
	onChange: (unit: ConversionUnit) => void;
	label: string;
}) {
	const t = useTranslate();

	return (
		<CatalogSelect
			options={CONVERSION_UNIT_VALUES.map((unit) => ({ value: unit, label: t(`converter.units.${unit}`) }))}
			value={value}
			ariaLabel={label}
			triggerClassName="min-w-0 flex-1"
			onValueChange={onChange}
		/>
	);
}

export function UnitConverter() {
	const t = useTranslate();
	const { locale } = usePage().props;
	const [value, setValue] = useState('100');
	const [from, setFrom] = useState<ConversionUnit>('mL');
	const [to, setTo] = useState<ConversionUnit>('g');
	const [ingredientIndex, setIngredientIndex] = useState(0);
	const crossing = needsDensity(from, to);
	const amount = Number.parseFloat(value);

	const result =
		Number.isNaN(amount) || amount === 0
			? null
			: convert(amount, from, to, crossing ? INGREDIENT_DENSITIES[ingredientIndex].density : undefined);

	return (
		<DialogSheet>
			<DialogTrigger
				render={
					<Button variant="ghost" className="text-muted-foreground">
						<ScaleIcon data-icon="inline-start" />
						{t('converter.title')}
					</Button>
				}
			/>
			<DialogSheetContent>
				<DialogHeader>
					<DialogTitle className="text-xl font-extrabold">{t('converter.title')}</DialogTitle>
				</DialogHeader>
				<div className="flex flex-col gap-3">
					<Input
						type="number"
						inputMode="decimal"
						min={0}
						value={value}
						onChange={(event) => setValue(event.target.value)}
						aria-label={t('converter.value')}
					/>

					<div className="flex items-center gap-2">
						<UnitSelect value={from} onChange={setFrom} label={t('converter.from')} />
						<Button
							variant="ghost"
							size="icon"
							aria-label={t('converter.swap')}
							onClick={() => {
								setFrom(to);
								setTo(from);
							}}
						>
							<ArrowRightLeftIcon />
						</Button>
						<UnitSelect value={to} onChange={setTo} label={t('converter.to')} />
					</div>

					{crossing && (
						<CatalogSelect
							options={INGREDIENT_DENSITIES.map(({ id }, index) => ({
								value: String(index),
								label: t(`converter.ingredients.${id}`),
							}))}
							value={String(ingredientIndex)}
							ariaLabel={t('converter.ingredient')}
							onValueChange={(next) => setIngredientIndex(Number(next))}
						/>
					)}

					<div className="rounded-lg bg-muted px-4 py-5 text-center">
						{result === null ? (
							<p className="text-sm text-muted-foreground">{t('converter.enter_value')}</p>
						) : (
							<p className="text-3xl font-bold font-stretch-80% tabular-nums">
								{formatResult(result, locale)}{' '}
								<span className="text-sm text-muted-foreground">{t(`converter.units.${to}`)}</span>
							</p>
						)}
					</div>
				</div>
			</DialogSheetContent>
		</DialogSheet>
	);
}
