import { type Data } from '@generated/data';
import { ExpiryWarningSettings } from '~/components/expiry_warning_settings';
import { SettingsCard, SettingsRow } from '~/components/settings';
import { Switch } from '~/components/ui/switch';
import { useTranslate } from '~/lib/translate';
import { useInventorySettings, useUpdateInventorySettings } from '~/lib/use_inventory_settings';

export function ExpirySettings({ warnings }: { warnings: Data.Inventory.ExpiryWarning[] }) {
	const t = useTranslate();
	const settings = useInventorySettings();
	const update = useUpdateInventorySettings();

	return (
		<SettingsCard>
			<SettingsRow label={<label htmlFor="expiry-tracked">{t('households.track_expiry')}</label>}>
				<Switch
					id="expiry-tracked"
					checked={settings.tracksExpiry}
					disabled={!settings.canManage}
					onCheckedChange={(tracksExpiry) => update({ tracksExpiry })}
				/>
			</SettingsRow>
			{settings.tracksExpiry && <ExpiryWarningSettings warnings={warnings} isReadOnly={!settings.canManage} />}
		</SettingsCard>
	);
}
