import { CheckIcon, ChevronDownIcon, StoreIcon } from 'lucide-react';
import { Chip } from '~/components/chip';
import { ShopMark } from '~/components/shop_mark';
import { ShopName } from '~/components/shop_name';
import { Button } from '~/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { ToggleGroup } from '~/components/ui/toggle-group';
import { shopLabel } from '~/lib/shop';
import { type Shop } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';

interface ShopPickerProps {
	shops: Shop[];
	shop: Shop | null;
	onChange: (shop: Shop | null) => void;
}

export function ShopMenu({ shops, shop, onChange }: ShopPickerProps) {
	const t = useTranslate();
	const chosen = shop && shopLabel(shop);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="outline"
						aria-label={t('common.labelled', {
							label: t('spending.shop'),
							value: chosen ?? t('shopping.shops.all'),
						})}
						data-chosen={shop ? '' : undefined}
						className="h-12 max-w-48 min-w-0 gap-1.5 rounded-xl px-2.5 text-sm font-semibold data-chosen:border-primary data-chosen:bg-primary data-chosen:text-primary-foreground sm:hidden"
					/>
				}
			>
				{shop ? <ShopMark name={shop.name} className="size-6.5 rounded-lg" /> : <StoreIcon />}
				<span className="min-w-0 text-left leading-tight">
					<span className="block truncate">{shop?.name ?? t('spending.shop')}</span>
					{shop?.town && <span className="block truncate font-normal">{shop.town}</span>}
				</span>
				<ChevronDownIcon />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-64 p-1.5">
				{[null, ...shops].map((choice) => (
					<DropdownMenuItem
						key={choice ? shopLabel(choice) : ''}
						aria-current={choice === shop ? 'true' : undefined}
						className="min-h-12 gap-3 px-2.5 text-base"
						onSelect={() => onChange(choice)}
					>
						<ShopMark name={choice?.name} className="size-7.5" />
						<span className="min-w-0 flex-1 leading-snug font-semibold">
							{choice ? <ShopName shop={choice} /> : t('shopping.shops.all')}
						</span>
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
			value={[shop ? shopLabel(shop) : ALL_SHOPS]}
			onValueChange={([choice]) => onChange(shops.find((candidate) => shopLabel(candidate) === choice) ?? null)}
			className="mb-4 flex-wrap max-sm:hidden"
		>
			<Chip value={ALL_SHOPS}>{t('shopping.shops.all')}</Chip>
			{shops.map((choice) => (
				<Chip key={shopLabel(choice)} value={shopLabel(choice)} className="gap-2 pl-1.5">
					<ShopMark name={choice.name} className="size-7 rounded-full" />
					<span>
						<ShopName shop={choice} />
					</span>
				</Chip>
			))}
		</ToggleGroup>
	);
}
