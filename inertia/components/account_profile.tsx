import { Form } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { localeNames, locales } from '#core/domain/locale';
import { type Data } from '@generated/data';
import { Avatar } from '~/components/avatar';
import { AvatarDialog } from '~/components/avatar_dialog';
import { CatalogSelect } from '~/components/catalog_select';
import { FormField, TextField } from '~/components/form_field';
import { SettingsCard } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';

/**
 * The browser may not list the one the account keeps, under an older name for instance.
 */
function timeZones(current: string) {
	return [...new Set([...Intl.supportedValuesOf('timeZone'), current])].sort();
}

export function AccountProfile({ account }: { account: Data.Identity.AccountDetails }) {
	const t = useTranslate();
	const { user } = usePage().props;
	const [locale, setLocale] = useState(account.locale);
	const [timeZone, setTimeZone] = useState(account.timeZone);

	return (
		<SettingsCard>
			{user && (
				<div className="flex items-center gap-4 px-4.5 py-4 sm:px-6">
					<Avatar name={user.avatar} className="size-18 sm:size-20" />
					<span className="flex-1 text-base font-semibold">{t('account.avatar.title')}</span>
					<AvatarDialog user={user} />
				</div>
			)}
			<Form
				route="account.profile.update"
				errorBag="profile"
				options={{ preserveScroll: true }}
				className="flex flex-col gap-4 px-4.5 py-4 sm:px-6"
			>
				{({ errors, processing }) => (
					<>
						<div className="grid gap-4 sm:grid-cols-3">
							<TextField
								name="name"
								label={t('common.first_name')}
								autoComplete="given-name"
								defaultValue={account.name}
								required
								error={errors.name}
							/>
							<FormField label={t('account.language')} error={errors.locale}>
								<CatalogSelect
									name="locale"
									options={locales.map((value) => ({ value, label: localeNames[value] }))}
									value={locale}
									onValueChange={setLocale}
								/>
							</FormField>
							<FormField label={t('account.time_zone')} error={errors.timeZone}>
								<CatalogSelect
									name="timeZone"
									options={timeZones(account.timeZone).map((value) => ({ value, label: value.replaceAll('_', ' ') }))}
									value={timeZone}
									onValueChange={setTimeZone}
								/>
							</FormField>
						</div>
						<Button type="submit" disabled={processing} className="self-start">
							{t('common.save')}
						</Button>
					</>
				)}
			</Form>
		</SettingsCard>
	);
}
