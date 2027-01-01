import { usePage } from '@inertiajs/react';
import { type ReactNode, useId, useState } from 'react';
import { measureText } from '#core/amount_text';
import { formatAmount } from '#core/text';
import { CatalogSelect } from '~/components/catalog_select';
import { KeypadSizeField } from '~/components/keypad_size_field';
import { SizeField } from '~/components/size_field';
import { Button } from '~/components/ui/button';
import { FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { WheelColumn } from '~/components/wheel_column';
import { countsFor, sizesFor, withKind, type AmountChoice, type Kind, type SizeUnit } from '~/lib/amount_choice';
import { type Catalog } from '~/lib/catalog';
import { usesTouch } from '~/lib/touch';
import { useTranslate } from '~/lib/translate';

interface AmountFieldProps {
	choice: AmountChoice;
	catalog: Catalog;
	/**
	 * What the pantry already weighs the product in, null when it counts it.
	 */
	measure: SizeUnit | null;
	error?: string;
	onChange: (choice: AmountChoice) => void;
}

function Columns({ children }: { children: ReactNode }) {
	return <div className="grid grid-cols-[1fr_1.35fr_1.35fr] gap-2 px-1.5">{children}</div>;
}

export function AmountField({ choice, catalog, measure, error, onChange }: AmountFieldProps) {
	const t = useTranslate();
	const { locale } = usePage().props;
	const errorId = useId();
	const [isTouch] = useState(usesTouch);
	const [isTyping, setTyping] = useState(false);
	const [draftCount, setDraftCount] = useState<string | null>(null);

	const kinds: Kind[] = [...catalog.containers, 'piece', 'loose'];

	function kindLabel(kind: Kind) {
		if (kind === 'loose') {
			return t('catalog.loose');
		}

		return kind === 'piece'
			? t('catalog.units.piece', { count: choice.count })
			: t(`catalog.containers.${kind}`, { count: choice.count });
	}

	function sizeLabel(size: number | null) {
		return size === null ? t('inventory.amount.no_size') : measureText(size, choice.sizeUnit, locale, t);
	}

	function typeCount(text: string) {
		setDraftCount(text);

		if (Number(text) > 0) {
			onChange({ ...choice, count: Number(text) });
		}
	}

	return (
		<fieldset aria-label={t('common.quantity')} aria-describedby={error && errorId} className="flex min-w-0 flex-col">
			<Columns>
				{(['count', 'container', 'size'] as const).map((column) => (
					<span key={column} aria-hidden className="pb-1.5 text-center text-sm text-muted-foreground">
						{t(`inventory.amount.${column}`)}
					</span>
				))}
			</Columns>
			{isTouch && !isTyping ? (
				<div
					data-drawer-no-drag
					className="relative rounded-xl bg-muted in-data-picking:bg-note-ok in-data-wanting:bg-note-low"
				>
					<div
						aria-hidden
						className="absolute inset-x-0 top-11 h-11 rounded-lg bg-card shadow-[0_0_0_1.5px_var(--color-input)]"
					/>
					<Columns>
						<WheelColumn
							label={t('inventory.amount.count')}
							initialValues={countsFor(choice)}
							labelOf={(count) => formatAmount(count, locale)}
							value={choice.count}
							onChange={(count) => onChange({ ...choice, count })}
						/>
						<WheelColumn
							label={t('inventory.amount.container')}
							initialValues={kinds}
							labelOf={kindLabel}
							value={choice.kind}
							onChange={(kind) => onChange(withKind(choice, kind, measure))}
						/>
						<WheelColumn
							key={choice.kind}
							label={t('inventory.amount.size')}
							initialValues={sizesFor(choice)}
							labelOf={sizeLabel}
							value={choice.size}
							onChange={(size) => onChange({ ...choice, size })}
						/>
					</Columns>
				</div>
			) : (
				<Columns>
					<Input
						type="number"
						inputMode="decimal"
						min={0}
						step="any"
						required
						aria-label={t('inventory.amount.count')}
						value={draftCount ?? String(choice.count)}
						onFocus={(event) => event.target.select()}
						onChange={(event) => typeCount(event.target.value)}
						onBlur={() => setDraftCount(null)}
						className="h-11 bg-card text-center text-base tabular-nums md:text-base"
					/>
					<CatalogSelect
						ariaLabel={t('inventory.amount.container')}
						options={kinds.map((value) => ({ value, label: kindLabel(value) }))}
						value={choice.kind}
						onValueChange={(kind) => onChange(withKind(choice, kind, measure))}
						triggerClassName="h-11! w-full bg-card text-base"
					/>
					{isTouch ? (
						<KeypadSizeField key={choice.kind} choice={choice} onChange={onChange} />
					) : (
						<SizeField choice={choice} sizeLabel={sizeLabel} onChange={onChange} />
					)}
				</Columns>
			)}
			{isTouch && (
				<Button variant="link" className="mt-1 h-11 self-center" onClick={() => setTyping(!isTyping)}>
					{t(isTyping ? 'inventory.amount.wheel' : 'inventory.amount.type')}
				</Button>
			)}
			{error && (
				<FieldError id={errorId} className="mt-2">
					{error}
				</FieldError>
			)}
		</fieldset>
	);
}
