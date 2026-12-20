import { Form, useRouter } from '@adonisjs/inertia/react'
import { Head, usePage } from '@inertiajs/react'
import {
  BellPlusIcon,
  LockIcon,
  LogOutIcon,
  MailIcon,
  MonitorIcon,
  PlugIcon,
  PlusIcon,
  SendIcon,
  SmartphoneIcon,
  Trash2Icon,
} from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { format } from '#utils/dates'
import { type Data } from '@generated/data'
import { client } from '~/client'
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog'
import { ConnectorGuide } from '~/components/connector_guide'
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet'
import { Page, PageHeader } from '~/components/page'
import {
  SettingsCard,
  SettingsInput,
  SettingsLinkRow,
  SettingsRow,
  SettingsSection,
} from '~/components/settings'
import { Button } from '~/components/ui/button'
import { DialogClose, DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog'
import { Switch } from '~/components/ui/switch'
import { usePushSubscription } from '~/notifications/use_push_subscription'
import { type InertiaProps } from '~/types'

type PageProps = InertiaProps<{
  account: Data.Identity.AccountDetails
  oauthConnections: Data.Identity.OauthConnection[]
  notifications: Data.Notifications.NotificationSettings
  pushDevices: Data.Notifications.PushDevice[]
  householdAlerts: Data.Notifications.HouseholdAlerts[]
  vapidPublicKey: string | null
  mcpUrl: string
  canSignInWithGoogle: boolean
}>

function formatDate(value: string) {
  return format(value, 'd MMM yyyy')
}

function ReceivedInvitations({
  invitations,
}: {
  invitations: Data.Households.ReceivedInvitation[]
}) {
  const router = useRouter()

  return (
    <ul
      id="invitations"
      aria-label="Invitations reçues"
      className="flex scroll-mt-6 flex-col gap-6"
    >
      {invitations.map((invitation) => (
        <li
          key={invitation.id}
          data-swatch="tomato"
          className="relative flex max-w-140 flex-wrap items-center justify-between gap-4 rounded-[3px_3px_10px_3px] bg-note-soon px-5.5 pt-6 pb-5 shadow-[0_10px_18px_-12px_rgb(41_35_30/0.75)]"
        >
          <span
            aria-hidden
            className="magnet absolute -top-2.25 left-1/2 size-5 -translate-x-1/2"
          />
          <div className="min-w-0 flex-[1_1_15rem]">
            <p className="text-[15px] leading-snug font-semibold">
              {invitation.inviterName} t'invite dans {invitation.householdName}
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Jusqu'au {formatDate(invitation.expiresAt)}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() =>
                router.delete(
                  { route: 'account.invitations.destroy', routeParams: { id: invitation.id } },
                  { preserveScroll: true }
                )
              }
            >
              Refuser
            </Button>
            <Form route="account.invitations.accept" routeParams={{ id: invitation.id }}>
              {({ processing }) => (
                <Button type="submit" disabled={processing}>
                  Rejoindre
                </Button>
              )}
            </Form>
          </div>
        </li>
      ))}
    </ul>
  )
}

function ProfileCard({ account }: { account: Data.Identity.AccountDetails }) {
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
              <SettingsInput
                id="name"
                name="name"
                label="Prénom"
                autoComplete="given-name"
                defaultValue={account.name}
                required
                error={errors.name}
              />
            </div>
            <Button type="submit" disabled={processing} className="sm:mt-7">
              Enregistrer
            </Button>
          </>
        )}
      </Form>
    </SettingsCard>
  )
}

/**
 * A dialog holding one form of the account, closed once the server
 * accepts it and left open, with what was typed, when it refuses.
 */
function FormDialog({
  title,
  trigger,
  children,
}: {
  title: string
  trigger: ReactNode
  children: (close: () => void) => ReactNode
}) {
  const [isOpen, setOpen] = useState(false)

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
  )
}

function DialogActions({ submitLabel, processing }: { submitLabel: string; processing: boolean }) {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
      <Button type="submit" disabled={processing}>
        {submitLabel}
      </Button>
    </div>
  )
}

function ConnectionCard({
  account,
  canSignInWithGoogle,
}: {
  account: Data.Identity.AccountDetails
  canSignInWithGoogle: boolean
}) {
  const passwordTitle = account.hasPassword ? 'Modifier le mot de passe' : 'Définir un mot de passe'

  return (
    <SettingsCard>
      <SettingsRow label="Adresse e-mail" value={account.email}>
        <FormDialog title="Changer d'adresse e-mail" trigger="Changer">
          {(close) => (
            <Form
              route="account.email.update"
              errorBag="email"
              options={{ preserveScroll: true }}
              onSuccess={close}
              className="flex flex-col gap-5"
            >
              {({ errors, processing }) => (
                <>
                  <p className="rounded-lg bg-muted px-3.5 py-3 font-semibold break-all">
                    {account.email}
                  </p>
                  <SettingsInput
                    id="new-email"
                    type="email"
                    name="email"
                    label="Nouvelle adresse e-mail"
                    autoComplete="email"
                    required
                    error={errors.email}
                  />
                  {account.hasPassword && (
                    <SettingsInput
                      id="email-password"
                      type="password"
                      name="password"
                      label="Mot de passe actuel"
                      autoComplete="current-password"
                      required
                      error={errors.password}
                    />
                  )}
                  <DialogActions
                    submitLabel="Envoyer le lien de confirmation"
                    processing={processing}
                  />
                </>
              )}
            </Form>
          )}
        </FormDialog>
      </SettingsRow>
      <SettingsRow label="Mot de passe" value={account.hasPassword ? '••••••••' : 'Aucun'}>
        <FormDialog title={passwordTitle} trigger={account.hasPassword ? 'Modifier' : 'Définir'}>
          {(close) => (
            <Form
              route="account.password.update"
              errorBag="password"
              options={{ preserveScroll: true }}
              onSuccess={close}
              className="flex flex-col gap-5"
            >
              {({ errors, processing }) => (
                <>
                  {account.hasPassword && (
                    <SettingsInput
                      id="current-password"
                      type="password"
                      name="currentPassword"
                      label="Mot de passe actuel"
                      autoComplete="current-password"
                      required
                      error={errors.currentPassword}
                    />
                  )}
                  <SettingsInput
                    id="new-password"
                    type="password"
                    name="password"
                    label="Nouveau mot de passe, 8 caractères ou plus"
                    autoComplete="new-password"
                    required
                    error={errors.password}
                  />
                  <SettingsInput
                    id="new-password-confirmation"
                    type="password"
                    name="passwordConfirmation"
                    label="Confirmer le nouveau mot de passe"
                    autoComplete="new-password"
                    required
                    error={errors.passwordConfirmation}
                  />
                  <DialogActions submitLabel={passwordTitle} processing={processing} />
                </>
              )}
            </Form>
          )}
        </FormDialog>
      </SettingsRow>
      {(canSignInWithGoogle || account.isGoogleLinked) && (
        <SettingsRow label="Google" value={account.isGoogleLinked ? 'Lié' : 'Non lié'} />
      )}
    </SettingsCard>
  )
}

function AssistantsCard({
  oauthConnections,
  mcpUrl,
}: {
  oauthConnections: Data.Identity.OauthConnection[]
  mcpUrl: string
}) {
  const router = useRouter()

  return (
    <SettingsCard>
      <div className="flex flex-col gap-4 p-4.5 sm:px-6 sm:py-5.5">
        {oauthConnections.length > 0 && (
          <ul className="flex flex-col gap-2">
            {oauthConnections.map((connection) => {
              const name = connection.clientName ?? 'Application inconnue'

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
                        ? `Utilisé le ${formatDate(connection.lastUsedAt)}`
                        : 'Jamais utilisé'}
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
                        { preserveScroll: true }
                      )
                    }
                    trigger={
                      <Button variant="ghost" className="text-muted-foreground">
                        Révoquer
                      </Button>
                    }
                  />
                </li>
              )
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
  )
}

function NotificationSwitch({
  label,
  channel,
  checked,
  disabled,
  onCheckedChange,
}: {
  label: string
  channel: string
  checked: boolean
  disabled?: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <div className="flex min-h-12 items-center gap-3 border-t border-dashed text-[15px] font-medium">
      <span className="flex-1">{label}</span>
      <Switch
        aria-label={`${label} ${channel}`}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
      />
    </div>
  )
}

function NotificationsCard({
  notifications,
  pushDevices,
  vapidPublicKey,
  isSharingKitchen,
}: {
  notifications: Data.Notifications.NotificationSettings
  pushDevices: Data.Notifications.PushDevice[]
  vapidPublicKey: string | null
  isSharingKitchen: boolean
}) {
  const router = useRouter()
  const push = usePushSubscription()
  const hasDevice = pushDevices.length > 0
  const isThisDeviceAdded = pushDevices.some((device) => device.endpoint === push.endpoint)

  function update(changes: Partial<Data.Notifications.NotificationSettings>) {
    router.visit(
      { route: 'account.notifications.update' },
      { preserveScroll: true, preserveState: true, data: changes }
    )
  }

  async function addThisDevice(publicKey: string) {
    const subscription = await push.subscribe(publicKey)

    if (subscription) {
      router.visit(
        { route: 'account.push_devices.store' },
        { preserveScroll: true, preserveState: true, data: subscription }
      )
    }
  }

  async function removeDevice(device: Data.Notifications.PushDevice) {
    if (device.endpoint === push.endpoint) {
      await push.unsubscribe()
    }

    router.visit(
      { route: 'account.push_devices.destroy', routeParams: { id: device.id } },
      { preserveScroll: true, preserveState: true }
    )
  }

  return (
    <SettingsCard>
      <div className="flex flex-col gap-6 p-4.5 sm:px-6 sm:py-5.5">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(14.5rem,1fr))] gap-x-10 gap-y-5">
          <div>
            <h3 className="mb-1.5 flex items-center gap-2 text-base">
              <MailIcon aria-hidden className="size-4 text-muted-foreground" />
              Par e-mail
            </h3>
            <NotificationSwitch
              label="Péremptions du matin"
              channel="par e-mail"
              checked={notifications.expiryMail}
              onCheckedChange={(expiryMail) => update({ expiryMail })}
            />
            <div className="flex min-h-12 items-center gap-3 border-t border-dashed text-[15px] font-medium">
              <span className="flex-1">Sécurité du compte</span>
              <span className="flex items-center gap-1 text-[13px] font-semibold text-muted-foreground">
                <LockIcon aria-hidden className="size-3.5" />
                Toujours
              </span>
            </div>
          </div>
          {vapidPublicKey && (
            <div>
              <h3 className="mb-1.5 flex items-center gap-2 text-base">
                <SmartphoneIcon aria-hidden className="size-4 text-muted-foreground" />
                Sur mes appareils
              </h3>
              <NotificationSwitch
                label="Péremptions du matin"
                channel="sur mes appareils"
                checked={hasDevice && notifications.expiryPush}
                disabled={!hasDevice}
                onCheckedChange={(expiryPush) => update({ expiryPush })}
              />
              <NotificationSwitch
                label="Mes recettes lancées"
                channel="sur mes appareils"
                checked={hasDevice && notifications.cookingPush}
                disabled={!hasDevice}
                onCheckedChange={(cookingPush) => update({ cookingPush })}
              />
              {isSharingKitchen && (
                <NotificationSwitch
                  label="Recettes lancées par le foyer"
                  channel="sur mes appareils"
                  checked={hasDevice && notifications.householdCookingPush}
                  disabled={!hasDevice}
                  onCheckedChange={(householdCookingPush) => update({ householdCookingPush })}
                />
              )}
              <NotificationSwitch
                label="Sécurité du compte"
                channel="sur mes appareils"
                checked={hasDevice && notifications.securityPush}
                disabled={!hasDevice}
                onCheckedChange={(securityPush) => update({ securityPush })}
              />
            </div>
          )}
        </div>

        {vapidPublicKey && (
          <div className="flex flex-col gap-2.5">
            <h3 className="text-base">Appareils</h3>
            {hasDevice && (
              <ul className="flex flex-col gap-2">
                {pushDevices.map((device) => (
                  <li
                    key={device.id}
                    className="flex min-h-14 items-center gap-3 rounded-lg bg-muted py-2 pr-2 pl-3.5"
                  >
                    {device.isMobile ? (
                      <SmartphoneIcon
                        aria-hidden
                        className="size-4 shrink-0 text-muted-foreground"
                      />
                    ) : (
                      <MonitorIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] leading-snug font-semibold">{device.label}</p>
                      <p className="text-sm text-muted-foreground">
                        {device.endpoint === push.endpoint ? 'Cet appareil, ajouté' : 'Ajouté'} le{' '}
                        {formatDate(device.createdAt)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      className="text-muted-foreground max-sm:size-9 max-sm:px-0"
                      aria-label={`Tester ${device.label}`}
                      onClick={() =>
                        router.visit(
                          { route: 'account.push_devices.test', routeParams: { id: device.id } },
                          { preserveScroll: true, preserveState: true }
                        )
                      }
                    >
                      <SendIcon />
                      <span className="max-sm:hidden">Tester</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Retirer ${device.label}`}
                      onClick={() => removeDevice(device)}
                    >
                      <Trash2Icon className="text-muted-foreground" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}

            {push.support === 'blocked' && (
              <div className="rounded-lg bg-note-soon px-3.5 py-3">
                <p className="text-[15px] leading-snug font-semibold">
                  Notifications bloquées dans ce navigateur
                </p>
                <p className="text-sm text-muted-foreground">
                  Autorise-les dans les réglages du site, puis recharge la page.
                </p>
              </div>
            )}
            {push.support === 'install_app' && (
              <div className="rounded-lg bg-note-soon px-3.5 py-3">
                <p className="text-[15px] leading-snug font-semibold">
                  Sur iPhone, installe d'abord l'app
                </p>
                <p className="text-sm text-muted-foreground">
                  Partager, puis « Sur l'écran d'accueil ». Ouvre-la depuis son icône pour ajouter
                  cet appareil.
                </p>
              </div>
            )}
            {push.support === 'available' && !isThisDeviceAdded && (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => addThisDevice(vapidPublicKey)}
              >
                <BellPlusIcon data-icon="inline-start" />
                Ajouter cet appareil
              </Button>
            )}
          </div>
        )}
      </div>
    </SettingsCard>
  )
}

function DeleteAccount({ account }: { account: Data.Identity.AccountDetails }) {
  const consequence =
    'Ton compte est effacé tout de suite. Les foyers que tu partages restent à leurs autres membres.'

  return (
    <SettingsCard destructive>
      <SettingsRow label="Supprimer le compte" value={consequence}>
        <DialogSheet>
          <DialogTrigger render={<Button variant="destructive" />}>
            <Trash2Icon data-icon="inline-start" />
            Supprimer mon compte
          </DialogTrigger>
          <DialogSheetContent>
            <DialogHeader>
              <DialogTitle className="text-xl font-extrabold">Supprimer ton compte ?</DialogTitle>
            </DialogHeader>
            <Form
              route="account.destroy"
              errorBag="delete"
              options={{ preserveScroll: true }}
              className="flex flex-col gap-5"
            >
              {({ errors, processing }) => (
                <>
                  <p className="text-muted-foreground">{consequence}</p>
                  {account.hasPassword ? (
                    <SettingsInput
                      id="delete-password"
                      type="password"
                      name="password"
                      label="Mot de passe"
                      autoComplete="current-password"
                      required
                      error={errors.password}
                    />
                  ) : (
                    <SettingsInput
                      id="delete-email"
                      type="email"
                      name="email"
                      label="Adresse e-mail du compte"
                      autoComplete="off"
                      required
                      error={errors.email}
                    />
                  )}
                  <div className="flex flex-wrap justify-end gap-2">
                    <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
                    <Button type="submit" variant="destructive" disabled={processing}>
                      Supprimer mon compte
                    </Button>
                  </div>
                </>
              )}
            </Form>
          </DialogSheetContent>
        </DialogSheet>
      </SettingsRow>
    </SettingsCard>
  )
}

export default function ShowAccount({
  account,
  oauthConnections,
  notifications,
  pushDevices,
  householdAlerts,
  vapidPublicKey,
  mcpUrl,
  canSignInWithGoogle,
}: PageProps) {
  const { household, invitations = [] } = usePage().props
  const isSharingKitchen = householdAlerts.some(({ isShared }) => isShared)

  return (
    <>
      <Head title="Mon compte" />
      <Page>
        <PageHeader
          title="Compte"
          actions={
            <Form route="session.destroy">
              <Button type="submit" variant="outline" size="lg">
                <LogOutIcon data-icon="inline-start" />
                Se déconnecter
              </Button>
            </Form>
          }
        />
        <div className="flex flex-col gap-10">
          {invitations.length > 0 && <ReceivedInvitations invitations={invitations} />}
          <div className="grid items-start gap-x-8 gap-y-10 lg:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-10">
              <SettingsSection id="profile" title="Profil">
                <ProfileCard account={account} />
              </SettingsSection>
              <SettingsSection id="connection" title="Connexion">
                <ConnectionCard account={account} canSignInWithGoogle={canSignInWithGoogle} />
              </SettingsSection>
              <SettingsSection id="assistants" title="Assistants">
                <AssistantsCard oauthConnections={oauthConnections} mcpUrl={mcpUrl} />
              </SettingsSection>
            </div>
            <SettingsSection id="notifications" title="Notifications">
              <NotificationsCard
                notifications={notifications}
                pushDevices={pushDevices}
                vapidPublicKey={vapidPublicKey}
                isSharingKitchen={isSharingKitchen}
              />
              {household && (
                <SettingsCard>
                  <SettingsLinkRow
                    href={client.urlFor('households.show', { household: household.id })}
                    label="Délais avant la date"
                    value="Sur la page du foyer"
                  />
                </SettingsCard>
              )}
            </SettingsSection>
          </div>
          <DeleteAccount account={account} />
        </div>
      </Page>
    </>
  )
}
