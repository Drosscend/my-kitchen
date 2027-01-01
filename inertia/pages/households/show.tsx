import { type Data } from '@generated/data';
import { HouseholdMembers } from '~/components/household_members';
import { HouseholdPage } from '~/components/household_page';
import { useTranslate } from '~/lib/translate';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{
	overview: Data.Households.HouseholdOverview;
	invitationLink?: string;
}>;

export default function ShowHousehold({ overview, invitationLink }: PageProps) {
	const t = useTranslate();

	return (
		<HouseholdPage overview={overview} title={t('households.members.title')} isMenuOpen>
			<HouseholdMembers household={overview} invitationLink={invitationLink} />
		</HouseholdPage>
	);
}
