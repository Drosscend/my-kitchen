import { useRouter } from '@adonisjs/inertia/react';
import { type Data } from '@generated/data';
import { ExpiryWarningSettings } from '~/components/expiry_warning_settings';
import { SettingsCard, SettingsRow } from '~/components/settings';
import { Switch } from '~/components/ui/switch';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';

export function ExpirySettings({ warnings }: { warnings: Data.Inventory.ExpiryWarning[] }) {
	const t = useTranslate();
	const household = useHousehold();
	const settings = useInventorySettings();
	const router = useRouter();

	return (
		<SettingsCard>
			<SettingsRow label={<label htmlFor="expiry-tracked">{t('households.track_expiry')}</label>}>
				<Switch
					id="expiry-tracked"
					checked={settings.tracksExpiry}
					disabled={!settings.canManage}
					onCheckedChange={(tracksExpiry) =>
						router.visit(
							{ route: 'inventory.settings.update', routeParams: { household: household.id } },
							{
								data: { tracksExpiry },
								preserveScroll: true,
								preserveState: true,
								optimistic: () => ({ inventorySettings: { ...settings, tracksExpiry } }),
							},
						)
					}
				/>
			</SettingsRow>
			{settings.tracksExpiry && <ExpiryWarningSettings warnings={warnings} isReadOnly={!settings.canManage} />}
		</SettingsCard>
	);
}
