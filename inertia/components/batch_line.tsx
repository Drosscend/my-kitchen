import { MinusIcon, PlusIcon } from 'lucide-react';
import { ExpiryStamp } from '~/components/expiry_stamp';
import { Button } from '~/components/ui/button';
import { canExpire, type Batch, type Ingredient } from '~/lib/catalog';
import { useDateFormat } from '~/lib/dates';
import { useQuantityFormat } from '~/lib/quantities';
import { useTranslate } from '~/lib/translate';
import { useIngredientActions } from '~/lib/use_ingredient_actions';
import { useInventorySettings } from '~/lib/use_inventory_settings';

interface BatchLineProps {
	ingredient: Ingredient;
	batch: Batch;
	onEdit: () => void;
	onFinished: () => void;
}

export function BatchLine({ ingredient, batch, onEdit, onFinished }: BatchLineProps) {
	const t = useTranslate();
	const format = useQuantityFormat();
	const dates = useDateFormat();
	const settings = useInventorySettings();
	const { adjustBatch, removeBatch } = useIngredientActions(ingredient);
	const name = format.packs(batch);

	return (
		<li className="flex items-center gap-2 py-2">
			<div className="min-w-0 flex-1">
				<button
					type="button"
					onClick={onEdit}
					className="flex min-h-11 w-full cursor-pointer flex-col items-start justify-center gap-1 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
				>
					<span className="text-base font-semibold">{name}</span>
					{settings.tracksExpiry && canExpire(ingredient.category) && (
						<span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
							<ExpiryStamp {...batch} />
							{batch.isUrgent && batch.expiresOn && dates.day(batch.expiresOn)}
						</span>
					)}
				</button>
				{batch.isUrgent && (
					<Button
						variant="link"
						className="h-11 px-0"
						aria-label={t('common.labelled', { label: t('inventory.lot.finish'), value: format.amount(batch) })}
						onClick={() => {
							removeBatch(batch.id, true);
							onFinished();
						}}
					>
						{t('inventory.lot.finish')}
					</Button>
				)}
			</div>
			<Button
				variant="outline"
				size="icon"
				className="size-11 rounded-full"
				aria-label={t('inventory.remove_one', { name })}
				disabled={batch.quantity <= 0}
				onClick={() => adjustBatch(batch, 'minus')}
			>
				<MinusIcon />
			</Button>
			<button
				type="button"
				onClick={onEdit}
				aria-label={t('common.labelled', { label: t('common.quantity'), value: format.amount(batch) })}
				className="h-11 min-w-8 cursor-pointer rounded-md text-center text-lg font-bold whitespace-nowrap tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				{format.packCount(batch)}
			</button>
			<Button
				variant="outline"
				size="icon"
				className="size-11 rounded-full"
				aria-label={t('inventory.add_one', { name })}
				onClick={() => adjustBatch(batch, 'plus')}
			>
				<PlusIcon />
			</Button>
		</li>
	);
}
