import { CheckIcon, ChevronDownIcon, StoreIcon } from 'lucide-react';
import { ShopMark } from '~/components/shop_mark';
import { Button } from '~/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { useTranslate } from '~/lib/translate';

interface ShopPickerProps {
	shops: string[];
	shop: string | null;
	onChange: (shop: string | null) => void;
}

export function ShopMenu({ shops, shop, onChange }: ShopPickerProps) {
	const t = useTranslate();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="outline"
						aria-label={t('common.labelled', {
							label: t('spending.shop'),
							value: shop ?? t('shopping.shops.all'),
						})}
						data-chosen={shop ? '' : undefined}
						className="h-12 max-w-44 min-w-0 gap-1.5 rounded-xl border-input bg-card px-2.5 text-[15px] font-semibold data-chosen:border-primary data-chosen:bg-primary data-chosen:text-primary-foreground sm:hidden"
					/>
				}
			>
				{shop ? <ShopMark shop={shop} className="size-6.5 rounded-lg" /> : <StoreIcon />}
				<span className="truncate">{shop ?? t('spending.shop')}</span>
				<ChevronDownIcon />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-64 p-1.5">
				{[null, ...shops].map((choice) => (
					<DropdownMenuItem
						key={choice ?? ''}
						aria-current={choice === shop ? 'true' : undefined}
						className="min-h-12 gap-3 px-2.5 text-base aria-current:font-bold"
						onSelect={() => onChange(choice)}
					>
						<ShopMark shop={choice} className="size-7.5" />
						<span className="min-w-0 flex-1 truncate">{choice ?? t('shopping.shops.all')}</span>
						{choice === shop && <CheckIcon />}
					</DropdownMenuItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

const ALL_SHOPS = '';

export function ShopToggles({ shops, shop, onChange }: ShopPickerProps) {
	const t = useTranslate();

	return (
		<ToggleGroup
			variant="outline"
			aria-label={t('spending.shop')}
			value={[shop ?? ALL_SHOPS]}
			onValueChange={([choice]) => onChange(choice || null)}
			className="mb-4 flex-wrap max-sm:hidden"
		>
			{[ALL_SHOPS, ...shops].map((choice) => (
				<ToggleGroupItem
					key={choice}
					value={choice}
					data-shop={choice ? '' : undefined}
					className="h-11 gap-2 rounded-full bg-card px-3.5 text-[15px] font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary/90 aria-pressed:hover:text-primary-foreground data-shop:pl-1.75"
				>
					{choice && <ShopMark shop={choice} className="size-7.5 rounded-full" />}
					{choice || t('shopping.shops.all')}
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	);
}
