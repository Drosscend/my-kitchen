import { FormField } from '~/components/form_field';
import { ShopMark } from '~/components/shop_mark';
import { ShopName } from '~/components/shop_name';
import { ShopNameField } from '~/components/shop_name_field';
import { Input } from '~/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { search } from '~/lib/search';
import { OTHER_SHOP, shopChoiceOf, shopLabel, type ShopChoice } from '~/lib/shop';
import { type Shop } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';

const MAX_BUTTONS = 3;

interface ShopFieldProps {
	/**
	 * The most likely first: they have a button, the others are in the list of another shop.
	 */
	shops: Shop[];
	choice: ShopChoice;
	onChange: (choice: ShopChoice) => void;
}

export function ShopField({ shops, choice, onChange }: ShopFieldProps) {
	const t = useTranslate();

	function press(button: string | null) {
		const shop = shops.find((candidate) => shopLabel(candidate) === button) ?? null;
		onChange({ ...shopChoiceOf(shop), button });
	}

	return (
		<>
			<ToggleGroup
				aria-label={t('spending.shop')}
				value={choice.button ? [choice.button] : []}
				onValueChange={([button]) => press(button ?? null)}
				className="grid w-full grid-cols-2 gap-2"
			>
				{[...shops.slice(0, MAX_BUTTONS), null].map((shop) => (
					<ToggleGroupItem
						key={shop ? shopLabel(shop) : OTHER_SHOP}
						value={shop ? shopLabel(shop) : OTHER_SHOP}
						className="h-auto min-h-16 min-w-0 justify-start gap-2.5 rounded-xl border bg-card px-2.5 py-2 font-semibold aria-pressed:border-primary aria-pressed:bg-card aria-pressed:ring-1 aria-pressed:ring-primary"
					>
						<ShopMark name={shop?.name} className="size-9" />
						<span className="min-w-0 text-left leading-snug wrap-break-word whitespace-normal">
							{shop ? <ShopName shop={shop} /> : t('spending.other_shop')}
						</span>
					</ToggleGroupItem>
				))}
			</ToggleGroup>
			{choice.button === OTHER_SHOP && (
				<ShopNameField
					name={choice.name}
					suggestions={search(shops, choice.name, (shop) => [shopLabel(shop)])}
					onNameChange={(name) => onChange({ ...choice, name })}
					onPick={(shop) => onChange({ ...shopChoiceOf(shop), button: OTHER_SHOP })}
				/>
			)}
			{choice.button && (
				<FormField label={t('spending.town')}>
					<Input
						maxLength={60}
						value={choice.town}
						onChange={(event) => onChange({ ...choice, town: event.target.value })}
						className="h-12"
					/>
				</FormField>
			)}
		</>
	);
}
