import { Form, useRouter } from '@adonisjs/inertia/react';
import { type ReactNode, useState } from 'react';
import { type Data } from '@generated/data';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { TextField } from '~/components/form_field';
import { SettingsCard, SettingsRow } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { DialogClose, DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';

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
	return (
		<div className="flex flex-wrap justify-end gap-2">
			<DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
			<Button type="submit" disabled={processing}>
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
	const router = useRouter();
	const passwordTitle = account.hasPassword ? 'Modifier le mot de passe' : 'Définir un mot de passe';
	const linkedStatus = account.hasPassword ? 'Lié' : 'Lié, ta seule façon de te connecter';
	const googleStatus = account.isGoogleLinked ? linkedStatus : 'Non lié';

	return (
		<SettingsCard>
			<SettingsRow label="Adresse e-mail" value={account.email}>
				<AccountConnectionDialog title="Changer d'adresse e-mail" trigger="Changer">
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
										label="Nouvelle adresse e-mail"
										autoComplete="email"
										required
										error={errors.email}
									/>
									{account.hasPassword && (
										<TextField
											type="password"
											name="password"
											label="Mot de passe actuel"
											autoComplete="current-password"
											required
											error={errors.password}
										/>
									)}
									<AccountConnectionActions submitLabel="Envoyer le lien de confirmation" processing={processing} />
								</>
							)}
						</Form>
					)}
				</AccountConnectionDialog>
			</SettingsRow>
			<SettingsRow label="Mot de passe" value={account.hasPassword ? '••••••••' : 'Aucun'}>
				<AccountConnectionDialog title={passwordTitle} trigger={account.hasPassword ? 'Modifier' : 'Définir'}>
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
											label="Mot de passe actuel"
											autoComplete="current-password"
											required
											error={errors.currentPassword}
										/>
									)}
									<TextField
										type="password"
										name="password"
										label="Nouveau mot de passe, 8 caractères ou plus"
										autoComplete="new-password"
										required
										error={errors.password}
									/>
									<TextField
										type="password"
										name="passwordConfirmation"
										label="Confirmer le nouveau mot de passe"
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
								<Button type="submit" variant="outline" disabled={processing} aria-label="Lier mon compte Google">
									Lier
								</Button>
							)}
						</Form>
					)}
					{account.isGoogleLinked && account.hasPassword && (
						<ConfirmDeleteDialog
							title="Délier ton compte Google ?"
							description="Tu te connecteras avec ton adresse e-mail et ton mot de passe."
							confirmLabel="Délier"
							onConfirm={() => router.delete({ route: 'account.google.destroy' }, { preserveScroll: true })}
							trigger={
								<Button variant="outline" aria-label="Délier mon compte Google">
									Délier
								</Button>
							}
						/>
					)}
				</SettingsRow>
			)}
		</SettingsCard>
	);
}
