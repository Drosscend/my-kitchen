import { useRouter } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { capitalize } from '#core/text';
import { CatalogSelect } from '~/components/catalog_select';
import { SettingsCard, SettingsRow } from '~/components/settings';
import { Switch } from '~/components/ui/switch';
import { type InventorySettings } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';

export function SpendingSettings({ currencies }: { currencies: InventorySettings['currency'][] }) {
	const t = useTranslate();
	const household = useHousehold();
	const settings = useInventorySettings();
	const router = useRouter();
	const { locale } = usePage().props;
	const names = new Intl.DisplayNames(locale, { type: 'currency' });

	function currencyName(value: InventorySettings['currency']) {
		return capitalize(names.of(value) ?? value);
	}

	function update(changes: Partial<InventorySettings>) {
		router.visit(
			{ route: 'inventory.settings.update', routeParams: { household: household.id } },
			{
				method: 'put',
				data: changes,
				preserveScroll: true,
				preserveState: true,
				optimistic: () => ({ inventorySettings: { ...settings, ...changes } }),
			},
		);
	}

	return (
		<SettingsCard>
			<SettingsRow label={<label htmlFor="spending-tracked">{t('spending.track')}</label>}>
				<Switch
					id="spending-tracked"
					checked={settings.tracksPrices}
					disabled={!settings.canManage}
					onCheckedChange={(tracksPrices) => update({ tracksPrices })}
				/>
			</SettingsRow>
			{settings.tracksPrices && (
				<SettingsRow
					label={t('spending.currency')}
					value={settings.canManage ? undefined : currencyName(settings.currency)}
				>
					{settings.canManage && (
						<CatalogSelect
							options={currencies.map((value) => ({ value, label: currencyName(value) }))}
							value={settings.currency}
							ariaLabel={t('spending.currency')}
							triggerClassName="w-44 shrink-0"
							onValueChange={(currency) => update({ currency })}
						/>
					)}
				</SettingsRow>
			)}
		</SettingsCard>
	);
}
