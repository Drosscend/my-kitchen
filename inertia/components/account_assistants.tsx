import { useRouter } from '@adonisjs/inertia/react';
import { PlugIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { type Data } from '@generated/data';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { ConnectorGuide } from '~/components/connector_guide';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { SettingsCard } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { useDateFormat } from '~/lib/dates';
import { useTranslate } from '~/lib/translate';

export function AccountAssistants({
	oauthConnections,
	mcpUrl,
}: {
	oauthConnections: Data.Identity.OauthConnection[];
	mcpUrl: string;
}) {
	const t = useTranslate();
	const router = useRouter();
	const date = useDateFormat();

	return (
		<SettingsCard>
			<div className="flex flex-col gap-4 p-4.5 sm:px-6 sm:py-5.5">
				{oauthConnections.length > 0 && (
					<ul className="flex flex-col gap-2">
						{oauthConnections.map((connection) => {
							const name = connection.clientName ?? t('account.assistants.unknown');

							return (
								<li
									key={connection.id}
									className="flex min-h-14 items-center gap-3 rounded-lg bg-muted py-2 pr-2 pl-3.5"
								>
									<PlugIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
									<div className="min-w-0 flex-1">
										<p className="text-[15px] leading-snug font-semibold">{name}</p>
										<p className="text-sm text-muted-foreground">
											{connection.lastUsedAt
												? t('account.assistants.used_on', { day: date.day(connection.lastUsedAt) })
												: t('account.assistants.never_used')}
										</p>
									</div>
									<ConfirmDeleteDialog
										title={t('account.assistants.revoke_title', { name })}
										description={t('account.assistants.revoke_description', { name })}
										confirmLabel={t('account.assistants.revoke')}
										onConfirm={() =>
											router.delete(
												{
													route: 'account.oauth_connections.destroy',
													routeParams: { id: connection.id },
												},
												{ preserveScroll: true },
											)
										}
										trigger={
											<Button
												variant="ghost"
												size="icon"
												aria-label={t('common.labelled', { label: t('account.assistants.revoke'), value: name })}
											>
												<Trash2Icon className="text-muted-foreground" />
											</Button>
										}
									/>
								</li>
							);
						})}
					</ul>
				)}
				<DialogSheet>
					<DialogTrigger render={<Button variant="outline" className="w-full" />}>
						<PlusIcon data-icon="inline-start" />
						{t('account.assistants.connect')}
					</DialogTrigger>
					<DialogSheetContent className="sm:max-w-lg">
						<DialogHeader>
							<DialogTitle className="text-xl font-extrabold">{t('account.assistants.connect')}</DialogTitle>
						</DialogHeader>
						<ConnectorGuide mcpUrl={mcpUrl} embedded />
					</DialogSheetContent>
				</DialogSheet>
			</div>
		</SettingsCard>
	);
}
