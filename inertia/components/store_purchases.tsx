import { Form } from '@adonisjs/inertia/react';
import { PackageCheckIcon } from 'lucide-react';
import { type ComponentProps, useState } from 'react';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { FreshDates } from '~/components/fresh_dates';
import { Button } from '~/components/ui/button';
import { Checkbox } from '~/components/ui/checkbox';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';

interface StorePurchasesProps extends Pick<ComponentProps<typeof Button>, 'variant'> {
	items: ShoppingItem[];
}

/**
 * A sheet opens only for what a member has to say: what to keep of the household products, and the dates of the fresh ones.
 */
export function StorePurchases({ items, variant }: StorePurchasesProps) {
	const t = useTranslate();
	const household = useHousehold();
	const settings = useInventorySettings();
	const [isAsking, setAsking] = useState(false);
	const [dates, setDates] = useState<Record<string, string | null>>({});
	const [leftOutIds, setLeftOutIds] = useState<string[]>([]);

	const supplies = items.filter((item) => item.isHousehold);
	const stored = items.filter((item) => !leftOutIds.includes(item.id));
	const fresh = settings.tracksExpiry ? stored.filter((item) => item.state === 'fresh') : [];
	const undated = fresh.filter((item) => !dates[item.id]).length;
	const hasQuestions = supplies.length > 0 || fresh.length > 0;

	const form = {
		route: 'shopping.purchases.store',
		routeParams: { household: household.id },
		options: { preserveScroll: true, preserveState: true },
		transform: () => ({
			purchases: stored.map(({ id }) => ({ id, expiresOn: dates[id] ?? null })),
			discarded: leftOutIds,
		}),
	} as const;

	return (
		<>
			{hasQuestions ? (
				<Button size="lg" variant={variant} onClick={() => setAsking(true)}>
					{t('shopping.store.confirm')}
				</Button>
			) : (
				<Form {...form}>
					{({ processing }) => (
						<Button type="submit" size="lg" variant={variant} disabled={processing || items.length === 0}>
							{t('shopping.store.confirm')}
						</Button>
					)}
				</Form>
			)}
			<DialogSheet
				open={isAsking && items.length > 0}
				onOpenChange={setAsking}
				onOpenChangeComplete={(isOpen) => {
					if (!isOpen) {
						setDates({});
						setLeftOutIds([]);
					}
				}}
			>
				<DialogSheetContent className="sm:max-w-lg">
					<DialogHeader>
						<DialogTitle className="pr-8 text-xl font-extrabold">{t('shopping.store.title')}</DialogTitle>
					</DialogHeader>
					<Form {...form} onSuccess={(page) => page.flash.error || setAsking(false)} className="flex flex-col gap-4">
						{({ processing }) => (
							<>
								{supplies.length > 0 && (
									<ul className="-mt-2 divide-y divide-dashed">
										{supplies.map((item) => (
											<li key={item.id}>
												<label className="flex min-h-14 cursor-pointer items-center gap-2 text-muted-foreground">
													<span className="min-w-0 flex-1 text-lg leading-snug font-semibold wrap-break-word text-foreground">
														{item.name}
													</span>
													<Checkbox
														checked={stored.includes(item)}
														onCheckedChange={(isKept) =>
															setLeftOutIds((current) =>
																isKept ? current.filter((id) => id !== item.id) : [...current, item.id],
															)
														}
														className="size-5 cursor-pointer bg-card"
													/>
													{t('shopping.store.keep')}
												</label>
											</li>
										))}
									</ul>
								)}
								{fresh.length > 0 && (
									<>
										<h3 className="text-base text-muted-foreground">{t('shopping.store.dates')}</h3>
										<FreshDates items={fresh} dates={dates} onChange={setDates} />
									</>
								)}
								<Button type="submit" size="lg" disabled={processing}>
									<PackageCheckIcon data-icon="inline-start" />
									{undated > 0 ? t('shopping.store.confirm_undated', { count: undated }) : t('shopping.store.confirm')}
								</Button>
							</>
						)}
					</Form>
				</DialogSheetContent>
			</DialogSheet>
		</>
	);
}
