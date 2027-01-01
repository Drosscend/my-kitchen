import { type ReactNode } from 'react';
import { type Data } from '@generated/data';
import { client } from '~/client';
import { HouseholdSettingsMenu } from '~/components/household_settings_menu';
import { RenameHouseholdDialog } from '~/components/rename_household_dialog';
import { SettingsPage } from '~/components/settings_page';
import { useTranslate } from '~/lib/translate';

interface HouseholdPageProps {
	overview: Data.Households.HouseholdOverview;
	title: string;
	isMenuOpen?: boolean;
	children: ReactNode;
}

export function HouseholdPage({ overview, ...section }: HouseholdPageProps) {
	const t = useTranslate();

	return (
		<SettingsPage
			heading={{
				title: overview.name,
				titleAction: overview.canManage && <RenameHouseholdDialog household={overview} />,
				meta: t('households.members.count', { count: overview.members.length }),
			}}
			menu={<HouseholdSettingsMenu overview={overview} />}
			menuHref={client.urlFor('households.show', { household: overview.id })}
			{...section}
		/>
	);
}
