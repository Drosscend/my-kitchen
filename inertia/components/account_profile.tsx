import { Form } from '@adonisjs/inertia/react';
import { type Data } from '@generated/data';
import { TextField } from '~/components/form_field';
import { SettingsCard } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';

export function AccountProfile({ account }: { account: Data.Identity.AccountDetails }) {
	const t = useTranslate();

	return (
		<SettingsCard>
			<Form
				route="account.profile.update"
				errorBag="profile"
				options={{ preserveScroll: true }}
				className="flex flex-wrap items-start gap-3 px-4.5 py-4 sm:px-6"
			>
				{({ errors, processing }) => (
					<>
						<div className="min-w-0 flex-[1_1_13.75rem]">
							<TextField
								name="name"
								label={t('common.first_name')}
								autoComplete="given-name"
								defaultValue={account.name}
								required
								error={errors.name}
							/>
						</div>
						<Button type="submit" disabled={processing} className="sm:mt-7">
							{t('common.save')}
						</Button>
					</>
				)}
			</Form>
		</SettingsCard>
	);
}
