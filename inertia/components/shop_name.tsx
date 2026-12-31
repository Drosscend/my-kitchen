import { type Shop } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';

export function ShopName({ shop }: { shop: Shop | null }) {
	const t = useTranslate();

	return (
		<>
			{shop?.name ?? t('spending.some_shop')}{' '}
			{shop?.town && <span className="inline-block font-normal">{shop.town}</span>}
		</>
	);
}
