import { useRouter } from '@adonisjs/inertia/react';
import { PackageCheckIcon } from 'lucide-react';
import { useState } from 'react';
import { AmountField } from '~/components/amount_field';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { TextField } from '~/components/form_field';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { amountOfChoice, choiceOf, type Amount } from '~/lib/amount_choice';
import { type Catalog } from '~/lib/catalog';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

const ONE_PIECE: Amount = { quantity: 1, unit: 'piece', container: null, size: null };

interface StoreTripItemFormProps {
	tripId: string;
	item: { id: string; name: string; amount: Amount | null };
	catalog: Catalog;
	onDone: () => void;
}

function StoreTripItemForm({ tripId, item, catalog, onDone }: StoreTripItemFormProps) {
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();
	const [name, setName] = useState(item.name);
	const [choice, setChoice] = useState(() => choiceOf(item.amount ?? ONE_PIECE));
	const [processing, setProcessing] = useState(false);

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();

				router.visit(
					{ route: 'purchases.items.store', routeParams: { household: household.id, id: tripId, itemId: item.id } },
					{
						data: { name, amount: { ...amountOfChoice(choice) } },
						preserveScroll: true,
						preserveState: true,
						onStart: () => setProcessing(true),
						onSuccess: (page) => page.flash.error || onDone(),
						onFinish: () => setProcessing(false),
					},
				);
			}}
			className="flex flex-col gap-4"
		>
			<TextField
				label={t('common.name')}
				required
				maxLength={100}
				value={name}
				onChange={(event) => setName(event.target.value)}
			/>
			<AmountField choice={choice} catalog={catalog} measure={null} onChange={setChoice} />
			<Button type="submit" size="lg" disabled={processing || !name.trim()}>
				<PackageCheckIcon data-icon="inline-start" />
				{t('common.add')}
			</Button>
		</form>
	);
}

export function StoreTripItemDialog({
	item,
	...form
}: Omit<StoreTripItemFormProps, 'item'> & { item: StoreTripItemFormProps['item'] | null }) {
	const t = useTranslate();

	return (
		<DialogSheet open={item !== null} onOpenChange={(isOpen) => isOpen || form.onDone()}>
			<DialogSheetContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="pr-8 text-xl font-extrabold">{t('inventory.add_title')}</DialogTitle>
				</DialogHeader>
				{item && <StoreTripItemForm key={item.id} item={item} {...form} />}
			</DialogSheetContent>
		</DialogSheet>
	);
}
