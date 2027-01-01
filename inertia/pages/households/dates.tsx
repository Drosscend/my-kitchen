import { type Data } from '@generated/data';
import { ExpirySettings } from '~/components/expiry_settings';
import { HouseholdPage } from '~/components/household_page';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	overview: Data.Households.HouseholdOverview;
	expiryWarnings: Data.Inventory.ExpiryWarning[];
}>;

export default function HouseholdDatesPage({ overview, expiryWarnings }: PageProps) {
	const t = useTranslate();

	return (
		<HouseholdPage overview={overview} title={t('households.dates')}>
			<ExpirySettings warnings={expiryWarnings} />
		</HouseholdPage>
	);
}
