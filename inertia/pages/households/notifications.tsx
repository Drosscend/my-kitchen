import { type Data } from '@generated/data';
import { FollowHousehold } from '~/components/follow_household';
import { HouseholdPage } from '~/components/household_page';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	overview: Data.Households.HouseholdOverview;
}>;

export default function HouseholdNotificationsPage({ overview }: PageProps) {
	const t = useTranslate();

	return (
		<HouseholdPage overview={overview} title={t('households.my_notifications')}>
			<FollowHousehold household={overview} />
		</HouseholdPage>
	);
}
