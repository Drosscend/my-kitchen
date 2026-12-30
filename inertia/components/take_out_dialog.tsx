import { useRouter } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { CheckIcon, PackageIcon, PencilIcon } from 'lucide-react';
import { type ComponentProps, useState } from 'react';
import { daysUntil } from '#core/dates';
import { AmountField } from '~/components/amount_field';
import { CountStepper } from '~/components/count_stepper';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { ExpiryChoice } from '~/components/expiry_choice';
import { ExpiryStamp } from '~/components/expiry_stamp';
import { Button } from '~/components/ui/button';
import { Checkbox } from '~/components/ui/checkbox';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { amountOfChoice, choiceOf, type Amount } from '~/lib/amount_choice';
import { type Catalog } from '~/lib/catalog';
import { dateIn } from '~/lib/expiry';
import { useQuantityFormat } from '~/lib/quantities';
import { type RecipePantryIngredient } from '~/lib/shopping_types';
import { forServings, takeable } from '~/lib/take_out';
import { useTranslate } from '~/lib/translate';

type Target = Parameters<ReturnType<typeof useRouter>['visit']>[0];

interface TakeOutFormProps {
	baseServings: number;
	ingredients: RecipePantryIngredient[];
	catalog: Catalog;
	tracksExpiry: boolean;
	target: Target;
	onDone: () => void;
}

interface TakeOutDialogProps extends TakeOutFormProps {
	open: boolean;
	onOpenChange: ComponentProps<typeof DialogSheet>['onOpenChange'];
}

interface Boxes {
	count: number;
	state: 'fresh' | 'frozen';
	expiresOn: string | null;
}

interface BoxesFieldProps {
	boxes: Boxes;
	tracksExpiry: boolean;
	onChange: (changes: Partial<Boxes>) => void;
}

function BoxesField({ boxes, tracksExpiry, onChange }: BoxesFieldProps) {
	const t = useTranslate();
	const { today } = usePage().props;
	const [isDating, setDating] = useState(false);
	const { count, state, expiresOn } = boxes;
	const label = t(`recipes.take_out.${state}`);

	return (
		<div className="flex flex-col gap-2 py-1.5">
			<CountStepper label={label} value={count} min={0} onChange={(value) => onChange({ count: value })} />
			{tracksExpiry && count > 0 && (
				<Button
					variant="ghost"
					aria-expanded={isDating}
					aria-label={t('shopping.store.expiry_of', { name: label })}
					onClick={() => setDating(!isDating)}
					className="-mt-1 -ml-2 self-start px-2"
				>
					<ExpiryStamp
						expiryStatus="ok"
						expiresOn={expiresOn}
						daysLeft={expiresOn ? daysUntil(expiresOn, today) : null}
					/>
					<PencilIcon className="text-muted-foreground" />
				</Button>
			)}
			{tracksExpiry && count > 0 && isDating && (
				<ExpiryChoice
					label={t('shopping.store.expiry_of', { name: label })}
					state={state}
					expiresOn={expiresOn}
					onChange={(date) => {
						onChange({ expiresOn: date });
						setDating(false);
					}}
				/>
			)}
		</div>
	);
}

interface AmountFormProps {
	amount: Amount;
	catalog: Catalog;
	onSave: (amount: Amount) => void;
}

function AmountForm({ amount, catalog, onSave }: AmountFormProps) {
	const t = useTranslate();
	const [choice, setChoice] = useState(() => choiceOf(amount));

	return (
		<>
			<AmountField
				choice={choice}
				catalog={catalog}
				measure={amount.unit === 'piece' ? null : amount.unit}
				onChange={setChoice}
			/>
			<Button size="lg" className="h-12 text-base" onClick={() => onSave(amountOfChoice(choice))}>
				<CheckIcon data-icon="inline-start" />
				{t('common.save')}
			</Button>
		</>
	);
}

function TakeOutForm({ baseServings, ingredients, catalog, tracksExpiry, target, onDone }: TakeOutFormProps) {
	const t = useTranslate();
	const format = useQuantityFormat();
	const router = useRouter();
	const { today } = usePage().props;
	const rows = takeable(ingredients);
	const [servings, setServings] = useState(baseServings);
	const [refs, setRefs] = useState(() => rows.filter(({ used }) => used).map(({ ref }) => ref));
	const [corrected, setCorrected] = useState<Record<string, Amount>>({});
	const [editedRef, setEditedRef] = useState<string | null>(null);

	const [boxes, setBoxes] = useState<Boxes[]>(() => [
		{ count: 0, state: 'fresh', expiresOn: tracksExpiry ? dateIn({ days: 3 }, today) : null },
		{ count: 0, state: 'frozen', expiresOn: tracksExpiry ? dateIn({ months: 3 }, today) : null },
	]);

	const storedBoxes = boxes.filter(({ count }) => count > 0);
	const [processing, setProcessing] = useState(false);
	const edited = rows.find(({ ref }) => ref === editedRef);
	const taken = rows.filter(({ ref }) => refs.includes(ref));

	function amountOf({ ref, used }: (typeof rows)[number]) {
		return corrected[ref] ?? (used && forServings(used, servings, baseServings));
	}

	function check(ref: string, isChecked: boolean) {
		setRefs((current) =>
			isChecked ? [...current.filter((item) => item !== ref), ref] : current.filter((item) => item !== ref),
		);
	}

	function takeOut() {
		router.visit(target, {
			method: 'post',
			preserveScroll: true,
			preserveState: true,
			data: {
				used: taken.map((row) => ({ ref: row.ref, ingredientId: row.product.id, ...amountOf(row) })),
				boxes: storedBoxes.map((box) => ({ ...box })),
			},
			onStart: () => setProcessing(true),
			onSuccess: (page) => page.flash.error || onDone(),
			onFinish: () => setProcessing(false),
		});
	}

	if (edited) {
		return (
			<>
				<b className="-mb-2 text-base">{edited.product.name}</b>
				<AmountForm
					key={edited.ref}
					amount={
						amountOf(edited) ?? {
							quantity: edited.product.unit === 'piece' ? 1 : 500,
							unit: edited.product.unit,
							container: null,
							size: null,
						}
					}
					catalog={catalog}
					onSave={(amount) => {
						setCorrected({ ...corrected, [edited.ref]: amount });
						check(edited.ref, true);
						setEditedRef(null);
					}}
				/>
			</>
		);
	}

	return (
		<div data-taking-out className="flex flex-col gap-4">
			{rows.length > 0 ? (
				<>
					<CountStepper
						label={t('recipes.take_out.servings')}
						value={servings}
						onChange={(value) => {
							setServings(value);
							setCorrected({});
						}}
					/>
					<h3 className="-mb-2 text-base">{t('recipes.take_out.used')}</h3>
					<ul className="-my-1 divide-y divide-dashed">
						{rows.map((row) => {
							const amount = amountOf(row);

							return (
								<li key={row.ref} className="flex min-h-13 items-center gap-2.5 py-1">
									<label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2.5">
										<Checkbox
											checked={refs.includes(row.ref)}
											onCheckedChange={(checked) =>
												checked && !amount ? setEditedRef(row.ref) : check(row.ref, checked === true)
											}
											className="size-5.5 cursor-pointer bg-card"
										/>
										<span className="min-w-0">
											<span className="block truncate text-base font-semibold">{row.product.name}</span>
											{row.isSuggested && <span className="block truncate text-muted-foreground">{row.name}</span>}
										</span>
									</label>
									<Button
										variant="secondary"
										aria-label={t('common.edit_name', { name: row.product.name })}
										onClick={() => setEditedRef(row.ref)}
										className="h-9 shrink-0 rounded-full bg-muted px-3 font-semibold text-muted-foreground tabular-nums"
									>
										{amount ? format.short(amount) : t('shopping.how_many')}
									</Button>
								</li>
							);
						})}
					</ul>
				</>
			) : (
				<p className="text-base text-muted-foreground">{t('recipes.take_out.nothing')}</p>
			)}

			<section aria-labelledby="boxes-title" className="rounded-xl bg-muted px-3 pt-3 pb-1.5">
				<h3 id="boxes-title" className="flex items-center gap-2 text-base">
					<PackageIcon aria-hidden className="size-5 text-muted-foreground" />
					{t('recipes.take_out.boxes')}
				</h3>
				<div className="divide-y divide-dashed divide-input/40">
					{boxes.map((box) => (
						<BoxesField
							key={box.state}
							boxes={box}
							tracksExpiry={tracksExpiry}
							onChange={(changes) =>
								setBoxes((current) =>
									current.map((item) => (item.state === box.state ? { ...item, ...changes } : item)),
								)
							}
						/>
					))}
				</div>
			</section>

			<Button
				size="lg"
				className="h-12 text-base"
				disabled={processing || (taken.length === 0 && storedBoxes.length === 0)}
				onClick={takeOut}
			>
				<CheckIcon data-icon="inline-start" />
				{t('recipes.take_out.confirm')}
			</Button>
		</div>
	);
}

export function TakeOutDialog({ open, onOpenChange, ...form }: TakeOutDialogProps) {
	const t = useTranslate();

	return (
		<DialogSheet open={open} onOpenChange={onOpenChange}>
			<DialogSheetContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="pr-8 text-xl font-extrabold">{t('recipes.take_out.title')}</DialogTitle>
				</DialogHeader>
				<TakeOutForm {...form} />
			</DialogSheetContent>
		</DialogSheet>
	);
}
