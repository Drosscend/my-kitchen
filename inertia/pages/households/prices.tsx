import { type Data } from '@generated/data';
import { HouseholdPage } from '~/components/household_page';
import { SpendingSettings } from '~/components/spending_settings';
import { type InventorySettings } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	overview: Data.Households.HouseholdOverview;
	currencies: InventorySettings['currency'][];
}>;

export default function HouseholdPricesPage({ overview, currencies }: PageProps) {
	const t = useTranslate();

	return (
		<HouseholdPage overview={overview} title={t('spending.settings')}>
			<SpendingSettings currencies={currencies} />
		</HouseholdPage>
	);
}
