import { Form } from '@adonisjs/inertia/react';
import { PackageCheckIcon } from 'lucide-react';
import { useState } from 'react';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { FreshDates } from '~/components/fresh_dates';
import { PickForm } from '~/components/pick_form';
import { ScanReceipt } from '~/components/scan_receipt';
import { StockChange } from '~/components/stock_change';
import { Button } from '~/components/ui/button';
import { Checkbox } from '~/components/ui/checkbox';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { type Catalog } from '~/lib/catalog';
import { useQuantityFormat } from '~/lib/quantities';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';

interface StorePurchasesDialogProps {
	items: ShoppingItem[];
	catalog: Catalog;
	canScan: boolean;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

type View = { name: 'summary' } | { name: 'dates' } | { name: 'pick'; id: ShoppingItem['id'] };

const SUMMARY: View = { name: 'summary' };

export function StorePurchasesDialog({ items, catalog, canScan, open, onOpenChange }: StorePurchasesDialogProps) {
	const t = useTranslate();
	const format = useQuantityFormat();
	const household = useHousehold();
	const settings = useInventorySettings();
	const [view, setView] = useState(SUMMARY);
	const [dates, setDates] = useState<Record<string, string | null>>({});
	const [keptHouseholdIds, setKeptHouseholdIds] = useState<string[]>([]);

	const stored = items.filter((item) => !item.isHousehold || keptHouseholdIds.includes(item.id));
	const fresh = settings.tracksExpiry ? stored.filter((item) => item.state === 'fresh') : [];
	const undated = fresh.filter((item) => !dates[item.id]).length;
	const picked = view.name === 'pick' && items.find((item) => item.id === view.id);

	function titleOf() {
		if (picked) {
			return picked.name;
		}

		return t(view.name === 'dates' ? 'shopping.store.dates' : 'shopping.basket.store');
	}

	return (
		<DialogSheet
			open={open && items.length > 0}
			onOpenChange={onOpenChange}
			onOpenChangeComplete={(isOpen) => {
				if (!isOpen) {
					setView(SUMMARY);
					setDates({});
					setKeptHouseholdIds([]);
				}
			}}
		>
			<DialogSheetContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="pr-8 text-xl font-extrabold">{titleOf()}</DialogTitle>
				</DialogHeader>
				{picked ? (
					<PickForm item={picked} catalog={catalog} onDone={() => setView(SUMMARY)} />
				) : (
					<Form
						route="shopping.purchases.store"
						routeParams={{ household: household.id }}
						options={{ preserveScroll: true, preserveState: true }}
						transform={() => ({
							purchases: stored.map(({ id }) => ({ id, expiresOn: dates[id] ?? null })),
							discarded: items.filter((item) => !stored.includes(item)).map(({ id }) => id),
						})}
						onSuccess={(page) => page.flash.error || onOpenChange(false)}
						className="flex flex-col gap-4"
					>
						{({ processing }) => (
							<>
								{view.name === 'summary' && (
									<ul className="-mt-2 divide-y divide-dashed">
										{items.map((item) => (
											<li key={item.id} className="flex items-center gap-2">
												<button
													type="button"
													aria-label={t('common.edit_name', { name: item.name })}
													onClick={() => setView({ name: 'pick', id: item.id })}
													className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md py-1.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
												>
													<span className="min-w-0 flex-1 text-muted-foreground">
														<span className="block truncate text-[17px] leading-snug font-semibold text-foreground">
															{item.name}
														</span>
														{item.taken && t('shopping.bought', { amount: format.short(item.taken) })}
													</span>
													{item.taken && stored.includes(item) && (
														<span className="text-base text-muted-foreground">
															<StockChange item={item} purchase={item.taken} />
														</span>
													)}
												</button>
												{item.isHousehold && (
													<label className="flex min-h-11 cursor-pointer items-center gap-2 text-muted-foreground">
														<Checkbox
															checked={keptHouseholdIds.includes(item.id)}
															onCheckedChange={(isKept) =>
																setKeptHouseholdIds((current) =>
																	isKept ? [...current, item.id] : current.filter((id) => id !== item.id),
																)
															}
															className="size-5 cursor-pointer bg-card"
														/>
														{t('shopping.store.keep')}
													</label>
												)}
											</li>
										))}
									</ul>
								)}
								{view.name === 'dates' && <FreshDates items={fresh} dates={dates} onChange={setDates} />}
								{view.name === 'summary' && fresh.length > 0 ? (
									<Button key="next" size="lg" className="h-12 text-base" onClick={() => setView({ name: 'dates' })}>
										{t('shopping.store.next')}
									</Button>
								) : (
									<Button key="store" type="submit" size="lg" disabled={processing} className="h-12 text-base">
										<PackageCheckIcon data-icon="inline-start" />
										{view.name === 'dates' && undated > 0
											? t('shopping.store.confirm_undated', { count: undated })
											: t('shopping.store.confirm')}
									</Button>
								)}
								{view.name === 'summary' && canScan && (
									<ScanReceipt variant="outline" size="lg" className="h-12 text-base" />
								)}
							</>
						)}
					</Form>
				)}
			</DialogSheetContent>
		</DialogSheet>
	);
}
