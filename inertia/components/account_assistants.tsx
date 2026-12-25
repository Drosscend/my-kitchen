import { useRouter } from '@adonisjs/inertia/react';
import { PlugIcon, PlusIcon } from 'lucide-react';
import { format } from '#core/dates';
import { type Data } from '@generated/data';
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog';
import { ConnectorGuide } from '~/components/connector_guide';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { SettingsCard } from '~/components/settings';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';

function formatDate(value: string) {
	return format(value, 'd MMM yyyy');
}

export function AccountAssistants({
	oauthConnections,
	mcpUrl,
}: {
	oauthConnections: Data.Identity.OauthConnection[];
	mcpUrl: string;
}) {
	const router = useRouter();

	return (
		<SettingsCard>
			<div className="flex flex-col gap-4 p-4.5 sm:px-6 sm:py-5.5">
				{oauthConnections.length > 0 && (
					<ul className="flex flex-col gap-2">
						{oauthConnections.map((connection) => {
							const name = connection.clientName ?? 'Application inconnue';

							return (
								<li
									key={connection.id}
									className="flex min-h-14 items-center gap-3 rounded-lg bg-muted py-2 pr-2 pl-3.5"
								>
									<PlugIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
									<div className="min-w-0 flex-1">
										<p className="text-[15px] leading-snug font-semibold">{name}</p>
										<p className="text-sm text-muted-foreground">
											{connection.lastUsedAt ? `Utilisé le ${formatDate(connection.lastUsedAt)}` : 'Jamais utilisé'}
										</p>
									</div>
									<ConfirmDeleteDialog
										title={`Révoquer l'accès de ${name} ?`}
										description={`${name} ne pourra plus lire ni modifier ton garde-manger sans une nouvelle autorisation.`}
										confirmLabel="Révoquer"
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
											<Button variant="ghost" className="text-muted-foreground">
												Révoquer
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
						Relier un assistant
					</DialogTrigger>
					<DialogSheetContent className="sm:max-w-lg">
						<DialogHeader>
							<DialogTitle className="text-xl font-extrabold">Relier un assistant</DialogTitle>
						</DialogHeader>
						<ConnectorGuide mcpUrl={mcpUrl} embedded />
					</DialogSheetContent>
				</DialogSheet>
			</div>
		</SettingsCard>
	);
}
