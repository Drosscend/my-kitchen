import { Form } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { PackageCheckIcon } from 'lucide-react';
import { useState } from 'react';
import { daysUntil } from '#core/dates';
import { CategoryMark } from '~/components/category_mark';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { ExpiryChoice } from '~/components/expiry_choice';
import { ExpiryStamp } from '~/components/expiry_stamp';
import { PickForm } from '~/components/pick_form';
import { StockChange } from '~/components/stock_change';
import { Button } from '~/components/ui/button';
import { Checkbox } from '~/components/ui/checkbox';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { type Catalog } from '~/lib/catalog';
import { useQuantityFormat } from '~/lib/quantities';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

interface StorePurchasesDialogProps {
	items: ShoppingItem[];
	catalog: Catalog;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

type View = { name: 'summary' } | { name: 'dates' } | { name: 'pick'; id: ShoppingItem['id'] };

const SUMMARY: View = { name: 'summary' };

export function StorePurchasesDialog({ items, catalog, open, onOpenChange }: StorePurchasesDialogProps) {
	const t = useTranslate();
	const format = useQuantityFormat();
	const household = useHousehold();
	const { today } = usePage().props;
	const [view, setView] = useState(SUMMARY);
	const [dates, setDates] = useState<Record<string, string | null>>({});
	const [openId, setOpenId] = useState<string | null>(null);
	const [keptHouseholdIds, setKeptHouseholdIds] = useState<string[]>([]);

	const stored = items.filter((item) => !item.isHousehold || keptHouseholdIds.includes(item.id));
	const fresh = stored.filter((item) => item.state === 'fresh');
	const undated = fresh.filter((item) => !dates[item.id]).length;
	const picked = view.name === 'pick' && items.find((item) => item.id === view.id);

	function askForDates() {
		setOpenId(fresh.find((item) => !(item.id in dates))?.id ?? null);
		setView({ name: 'dates' });
	}

	function date(id: string, expiresOn: string | null) {
		const next = { ...dates, [id]: expiresOn };
		setDates(next);
		setOpenId(fresh.find((item) => !(item.id in next))?.id ?? null);
	}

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
								{view.name === 'dates' && (
									<ul className="-mt-2 divide-y divide-dashed">
										{fresh.map((item) => (
											<li key={item.id} data-open={openId === item.id ? '' : undefined} className="data-open:pb-3">
												<button
													type="button"
													aria-expanded={openId === item.id}
													onClick={() => setOpenId(openId === item.id ? null : item.id)}
													className="flex min-h-12.5 w-full cursor-pointer items-center gap-3 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
												>
													<CategoryMark category={item.category} className="size-7" />
													<span className="min-w-0 flex-1 truncate text-[17px] font-semibold">{item.name}</span>
													<ExpiryStamp
														expiryStatus="ok"
														expiresOn={dates[item.id] ?? null}
														daysLeft={dates[item.id] ? daysUntil(dates[item.id] ?? today, today) : null}
													/>
												</button>
												{openId === item.id && (
													<ExpiryChoice
														label={t('shopping.store.expiry_of', { name: item.name })}
														state={item.state}
														expiresOn={dates[item.id] ?? null}
														onChange={(expiresOn) => date(item.id, expiresOn)}
													/>
												)}
											</li>
										))}
									</ul>
								)}
								{view.name === 'summary' && fresh.length > 0 ? (
									<Button key="next" size="lg" className="h-12 text-base" onClick={askForDates}>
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
							</>
						)}
					</Form>
				)}
			</DialogSheetContent>
		</DialogSheet>
	);
}
