import { Form, useRouter } from '@adonisjs/inertia/react';
import { type ReactNode, useState } from 'react';
import { type Data } from '@generated/data';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { TextField } from '~/components/form_field';
import { SettingsCard, SettingsRow } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { DialogClose, DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { useTranslate } from '~/lib/translate';

function AccountConnectionDialog({
	title,
	trigger,
	children,
}: {
	title: string;
	trigger: ReactNode;
	children: (close: () => void) => ReactNode;
}) {
	const [isOpen, setOpen] = useState(false);

	return (
		<DialogSheet open={isOpen} onOpenChange={setOpen}>
			<DialogTrigger render={<Button variant="outline" />}>{trigger}</DialogTrigger>
			<DialogSheetContent>
				<DialogHeader>
					<DialogTitle className="text-xl font-extrabold">{title}</DialogTitle>
				</DialogHeader>
				{children(() => setOpen(false))}
			</DialogSheetContent>
		</DialogSheet>
	);
}

function AccountConnectionActions({ submitLabel, processing }: { submitLabel: string; processing: boolean }) {
	const t = useTranslate();

	return (
		<div className="flex flex-wrap justify-end gap-2">
			<DialogClose render={<Button variant="outline" size="lg" />}>{t('common.cancel')}</DialogClose>
			<Button type="submit" size="lg" disabled={processing}>
				{submitLabel}
			</Button>
		</div>
	);
}

export function AccountConnection({
	account,
	canSignInWithGoogle,
}: {
	account: Data.Identity.AccountDetails;
	canSignInWithGoogle: boolean;
}) {
	const t = useTranslate();
	const router = useRouter();

	const passwordTitle = account.hasPassword
		? t('account.connection.change_password')
		: t('account.connection.set_password');

	const linkedStatus = account.hasPassword ? t('account.connection.linked') : t('account.connection.linked_only');
	const googleStatus = account.isGoogleLinked ? linkedStatus : t('account.connection.not_linked');

	return (
		<SettingsCard>
			<SettingsRow label={t('common.email')} value={account.email}>
				<AccountConnectionDialog
					title={t('account.connection.change_email_title')}
					trigger={t('account.connection.change_email')}
				>
					{(close) => (
						<Form
							route="account.email.update"
							errorBag="email"
							options={{ preserveScroll: true }}
							onSuccess={(page) => page.flash.error || close()}
							className="flex flex-col gap-5"
						>
							{({ errors, processing }) => (
								<>
									<p className="rounded-lg bg-muted px-3.5 py-3 font-semibold break-all">{account.email}</p>
									<TextField
										type="email"
										name="email"
										label={t('account.connection.new_email')}
										autoComplete="email"
										required
										error={errors.email}
									/>
									{account.hasPassword && (
										<TextField
											type="password"
											name="password"
											label={t('account.connection.current_password')}
											autoComplete="current-password"
											required
											error={errors.password}
										/>
									)}
									<AccountConnectionActions
										submitLabel={t('account.connection.send_confirmation')}
										processing={processing}
									/>
								</>
							)}
						</Form>
					)}
				</AccountConnectionDialog>
			</SettingsRow>
			<SettingsRow
				label={t('common.password')}
				value={account.hasPassword ? '••••••••' : t('account.connection.no_password')}
			>
				<AccountConnectionDialog
					title={passwordTitle}
					trigger={account.hasPassword ? t('common.edit') : t('account.connection.set')}
				>
					{(close) => (
						<Form
							route="account.password.update"
							errorBag="password"
							options={{ preserveScroll: true }}
							onSuccess={(page) => page.flash.error || close()}
							className="flex flex-col gap-5"
						>
							{({ errors, processing }) => (
								<>
									{account.hasPassword && (
										<TextField
											type="password"
											name="currentPassword"
											label={t('account.connection.current_password')}
											autoComplete="current-password"
											required
											error={errors.currentPassword}
										/>
									)}
									<TextField
										type="password"
										name="password"
										label={t('account.connection.new_password')}
										autoComplete="new-password"
										required
										error={errors.password}
									/>
									<TextField
										type="password"
										name="passwordConfirmation"
										label={t('account.connection.confirm_password')}
										autoComplete="new-password"
										required
										error={errors.passwordConfirmation}
									/>
									<AccountConnectionActions submitLabel={passwordTitle} processing={processing} />
								</>
							)}
						</Form>
					)}
				</AccountConnectionDialog>
			</SettingsRow>
			{(canSignInWithGoogle || account.isGoogleLinked) && (
				<SettingsRow label="Google" value={googleStatus}>
					{!account.isGoogleLinked && (
						<Form route="account.google.store">
							{({ processing }) => (
								<Button
									type="submit"
									variant="outline"
									disabled={processing}
									aria-label={t('account.connection.link_google')}
								>
									{t('account.connection.link')}
								</Button>
							)}
						</Form>
					)}
					{account.isGoogleLinked && account.hasPassword && (
						<ConfirmDeleteDialog
							title={t('account.connection.unlink_title')}
							description={t('account.connection.unlink_description')}
							confirmLabel={t('account.connection.unlink')}
							onConfirm={() => router.delete({ route: 'account.google.destroy' }, { preserveScroll: true })}
							trigger={
								<Button variant="outline" aria-label={t('account.connection.unlink_google')}>
									{t('account.connection.unlink')}
								</Button>
							}
						/>
					)}
				</SettingsRow>
			)}
		</SettingsCard>
	);
}
