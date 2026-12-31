import { LinkIcon } from 'lucide-react';
import { useState } from 'react';
import { CategoryMark } from '~/components/category_mark';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { useMoneyFormat } from '~/lib/money';
import { useQuantityFormat } from '~/lib/quantities';
import { type BasketItem, type ReceiptLine } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useInventorySettings } from '~/lib/use_inventory_settings';

interface BasketNotFoundProps<TLine> {
	items: BasketItem[];
	lines: TLine[];
	onLink: (line: TLine, item: BasketItem) => void;
}

export function BasketNotFound<TLine extends ReceiptLine & { key: string }>({
	items,
	lines,
	onLink,
}: BasketNotFoundProps<TLine>) {
	const t = useTranslate();
	const quantities = useQuantityFormat();
	const settings = useInventorySettings();
	const { money } = useMoneyFormat(settings.currency);
	const [linkedId, setLinkedId] = useState<string | null>(null);

	return (
		<section className="rounded-xl border border-warning bg-note-soon px-4 pt-4 pb-1 sm:px-6">
			<h2 className="mb-1 text-xl">{t('receipts.not_found')}</h2>
			<ul className="divide-y divide-dashed">
				{items.map((item) => (
					<li key={item.id} className="flex min-h-14 items-center gap-3 py-1.5">
						<CategoryMark category={item.category} className="size-7" />
						<span className="min-w-0 flex-1">
							<span className="block text-base leading-snug font-semibold wrap-break-word">{item.name}</span>
							<span className="block truncate text-muted-foreground">{quantities.toBuy(item.amount)}</span>
						</span>
						<Button
							variant="outline"
							aria-label={t('receipts.link_item', { name: item.name })}
							onClick={() => setLinkedId(item.id)}
						>
							<LinkIcon data-icon="inline-start" />
							{t('receipts.link')}
						</Button>
						<DialogSheet open={linkedId === item.id} onOpenChange={(isOpen) => isOpen || setLinkedId(null)}>
							<DialogSheetContent className="sm:max-w-lg">
								<DialogHeader>
									<DialogTitle className="pr-8 text-xl font-extrabold">
										{t('receipts.which_line', { name: item.name })}
									</DialogTitle>
								</DialogHeader>
								<ul className="divide-y divide-dashed">
									{lines.map((line) => (
										<li key={line.key}>
											<button
												type="button"
												className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-md py-1.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
												onClick={() => {
													setLinkedId(null);
													onLink(line, item);
												}}
											>
												<span className="min-w-0 flex-1">
													<span className="block text-base leading-snug font-semibold wrap-break-word">
														{line.text || line.name}
													</span>
													<span className="block truncate text-muted-foreground">{line.name}</span>
												</span>
												{settings.tracksPrices && (
													<span className="shrink-0 text-base font-bold tabular-nums">{money(line.price)}</span>
												)}
											</button>
										</li>
									))}
								</ul>
							</DialogSheetContent>
						</DialogSheet>
					</li>
				))}
			</ul>
		</section>
	);
}
