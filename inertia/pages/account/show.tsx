import { Form, Link, useRouter } from '@adonisjs/inertia/react'
import { Head, usePage } from '@inertiajs/react'
import {
  BellOffIcon,
  BellPlusIcon,
  ChevronRightIcon,
  HouseIcon,
  LockIcon,
  LogOutIcon,
  MonitorIcon,
  PlugIcon,
  SendIcon,
  ShareIcon,
  SmartphoneIcon,
  Trash2Icon,
} from 'lucide-react'
import { format } from '#utils/dates'
import { type Data } from '@generated/data'
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog'
import { ConnectorGuide } from '~/components/connector_guide'
import { Page, PageHeader } from '~/components/page'
import { SettingsContents, SettingsGroup, SettingsSection } from '~/components/settings'
import { Button } from '~/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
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
  invitations: Data.Households.ReceivedInvitation[]
  mcpUrl: string
  canSignInWithGoogle: boolean
}>

function formatDate(value: string) {
  return format(value, 'd MMM yyyy')
}

function NotificationSettings({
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
    <div className="space-y-6">
      <div
        data-push={vapidPublicKey !== null}
        className="[--notification-columns:minmax(0,1fr)_4.5rem] data-[push=true]:[--notification-columns:minmax(0,1fr)_4.5rem_4.5rem]"
      >
        <div className="grid grid-cols-(--notification-columns) pb-1 text-center text-xs font-medium text-muted-foreground">
          <span className="sr-only">Alerte</span>
          <span className="col-start-2">E-mail</span>
          {vapidPublicKey && <span>Push</span>}
        </div>
        <div className="grid min-h-12 grid-cols-(--notification-columns) items-center">
          <span className="text-sm font-medium">Péremption</span>
          <div className="flex justify-center">
            <Switch
              aria-label="Péremption par e-mail"
              checked={notifications.expiryMail}
              onCheckedChange={(expiryMail) => update({ expiryMail })}
            />
          </div>
          {vapidPublicKey && (
            <div className="flex justify-center">
              <Switch
                aria-label="Péremption en push"
                checked={hasDevice && notifications.expiryPush}
                disabled={!hasDevice}
                onCheckedChange={(expiryPush) => update({ expiryPush })}
              />
            </div>
          )}
        </div>
        <div className="grid min-h-12 grid-cols-(--notification-columns) items-center border-t">
          <span className="text-sm font-medium">Sécurité du compte</span>
          <div className="flex items-center justify-center gap-1.5 pl-5">
            <Switch aria-label="Sécurité du compte par e-mail, toujours envoyé" checked disabled />
            <LockIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
          </div>
          {vapidPublicKey && (
            <div className="flex justify-center">
              <Switch
                aria-label="Sécurité du compte en push"
                checked={hasDevice && notifications.securityPush}
                disabled={!hasDevice}
                onCheckedChange={(securityPush) => update({ securityPush })}
              />
            </div>
          )}
        </div>
        {vapidPublicKey && (
          <div className="grid min-h-12 grid-cols-(--notification-columns) items-center border-t">
            <span className="text-sm font-medium">Recettes lancées</span>
            <div className="col-start-3 flex justify-center">
              <Switch
                aria-label="Recettes lancées en push"
                checked={hasDevice && notifications.cookingPush}
                disabled={!hasDevice}
                onCheckedChange={(cookingPush) => update({ cookingPush })}
              />
            </div>
          </div>
        )}
        {vapidPublicKey && isSharingKitchen && (
          <div className="grid min-h-12 grid-cols-(--notification-columns) items-center border-t">
            <span className="text-sm font-medium">Recettes du foyer</span>
            <div className="col-start-3 flex justify-center">
              <Switch
                aria-label="Recettes du foyer en push"
                checked={hasDevice && notifications.householdCookingPush}
                disabled={!hasDevice}
                onCheckedChange={(householdCookingPush) => update({ householdCookingPush })}
              />
            </div>
          </div>
        )}
      </div>

      {vapidPublicKey && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Appareils</p>
          {hasDevice ? (
            <ul className="space-y-2">
              {pushDevices.map((device) => (
                <li
                  key={device.id}
                  className="flex items-center justify-between gap-4 rounded-md bg-muted py-2 pr-2 pl-4"
                >
                  <div className="min-w-0">
                    <p className="flex items-start gap-2 text-sm font-medium">
                      {device.isMobile ? (
                        <SmartphoneIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                      ) : (
                        <MonitorIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                      )}
                      <span>
                        {device.label}
                        {device.endpoint === push.endpoint && (
                          <span className="ml-2 inline-block rounded-sm bg-card px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
                            Cet appareil
                          </span>
                        )}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Ajouté le {formatDate(device.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        router.visit(
                          { route: 'account.push_devices.test', routeParams: { id: device.id } },
                          { preserveScroll: true, preserveState: true }
                        )
                      }
                    >
                      <SendIcon />
                      Tester
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Retirer ${device.label}`}
                      onClick={() => removeDevice(device)}
                    >
                      <Trash2Icon className="text-muted-foreground" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Aucun appareil</p>
          )}

          {push.support === 'blocked' && (
            <p className="flex gap-2.5 rounded-md bg-muted px-4 py-3 text-sm">
              <BellOffIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <span>
                <strong className="font-semibold">
                  Notifications bloquées dans ce navigateur.
                </strong>{' '}
                Autorise-les dans les réglages du site, puis recharge la page.
              </span>
            </p>
          )}
          {push.support === 'install_app' && (
            <p className="flex gap-2.5 rounded-md bg-muted px-4 py-3 text-sm">
              <ShareIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <span>
                <strong className="font-semibold">Sur iPhone, installe d'abord l'app :</strong>{' '}
                Partager, puis « Sur l'écran d'accueil ». Ouvre-la depuis l'icône pour ajouter cet
                appareil.
              </span>
            </p>
          )}
          {push.support === 'available' && !isThisDeviceAdded && (
            <Button variant="outline" onClick={() => addThisDevice(vapidPublicKey)}>
              <BellPlusIcon />
              Ajouter cet appareil
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * One switch per household for its expiry alerts, shown to a member of
 * several.
 */
function FollowedHouseholds({ households }: { households: Data.Notifications.HouseholdAlerts[] }) {
  const router = useRouter()

  return (
    <ul>
      {households.map((household) => (
        <li key={household.id} className="flex min-h-12 items-center justify-between gap-4">
          <label htmlFor={`household-alerts-${household.id}`} className="text-sm font-medium">
            {household.name}
          </label>
          <Switch
            id={`household-alerts-${household.id}`}
            checked={household.isFollowed}
            onCheckedChange={(isFollowed) =>
              router.visit(
                {
                  route: 'account.notifications.households.update',
                  routeParams: { household: household.id },
                },
                { preserveScroll: true, preserveState: true, data: { isFollowed } }
              )
            }
          />
        </li>
      ))}
    </ul>
  )
}

/**
 * The households of the account, each opening its page, and the
 * invitations mailed to its address.
 */
function HouseholdList({ invitations }: { invitations: Data.Households.ReceivedInvitation[] }) {
  const { households = [] } = usePage().props
  const router = useRouter()

  return (
    <>
      <SettingsSection description="Chaque foyer a son garde-manger, sa liste de courses et ses recettes. Ouvre un foyer pour voir ses membres ou inviter quelqu'un.">
        <ul className="space-y-2">
          {households.map((household) => (
            <li key={household.id}>
              <Link
                route="households.show"
                routeParams={{ household: household.id }}
                className="flex items-center gap-3 rounded-md bg-muted px-4 py-3 text-sm font-medium hover:bg-muted/70"
              >
                <HouseIcon className="size-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate">{household.name}</span>
                {household.isOwn && (
                  <span className="text-xs font-normal text-muted-foreground">Ton foyer</span>
                )}
                <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </SettingsSection>
      {invitations.length > 0 && (
        <SettingsSection title="Invitations reçues">
          <ul className="space-y-2">
            {invitations.map((invitation) => (
              <li
                key={invitation.id}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-md bg-muted px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {invitation.inviterName} t'invite dans {invitation.householdName}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Valable jusqu'au {formatDate(invitation.expiresAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() =>
                      router.delete(
                        {
                          route: 'account.invitations.destroy',
                          routeParams: { id: invitation.id },
                        },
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
        </SettingsSection>
      )}
    </>
  )
}

function RevokeConnectionDialog({ connection }: { connection: Data.Identity.OauthConnection }) {
  const router = useRouter()
  const name = connection.clientName ?? 'cette application'

  return (
    <ConfirmDeleteDialog
      title="Révoquer cet accès ?"
      description={`${name} ne pourra plus appeler le serveur MCP sans une nouvelle autorisation.`}
      confirmLabel="Révoquer"
      onConfirm={() =>
        router.visit({
          route: 'account.oauth_connections.destroy',
          routeParams: { id: connection.id },
        })
      }
      trigger={
        <Button variant="ghost" size="icon" aria-label={`Révoquer ${name}`}>
          <Trash2Icon className="text-muted-foreground" />
        </Button>
      }
    />
  )
}

export default function ShowAccount({
  account,
  oauthConnections,
  notifications,
  pushDevices,
  householdAlerts,
  vapidPublicKey,
  invitations,
  mcpUrl,
  canSignInWithGoogle,
}: PageProps) {
  const isSharingKitchen = householdAlerts.some((household) => household.isShared)

  return (
    <>
      <Head title="Mon compte" />
      <Page>
        <PageHeader
          title="Mon compte"
          actions={
            <Form route="session.destroy">
              <Button type="submit" variant="outline" size="lg">
                <LogOutIcon data-icon="inline-start" />
                Se déconnecter
              </Button>
            </Form>
          }
        />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_13rem] lg:gap-14">
          <div className="min-w-0 space-y-12">
            <SettingsGroup id="households" title="Foyers">
              <HouseholdList invitations={invitations} />
            </SettingsGroup>

            <SettingsGroup id="profile" title="Profil">
              <SettingsSection>
                <Form route="account.profile.update" errorBag="profile">
                  {({ errors, processing }) => (
                    <FieldGroup className="max-w-md">
                      <Field data-invalid={Boolean(errors.name)}>
                        <FieldLabel htmlFor="name">Prénom</FieldLabel>
                        <Input
                          id="name"
                          name="name"
                          autoComplete="given-name"
                          defaultValue={account.name}
                          required
                          aria-invalid={Boolean(errors.name)}
                        />
                        {errors.name && <FieldError>{errors.name}</FieldError>}
                      </Field>
                      <Button type="submit" disabled={processing} className="w-fit">
                        Enregistrer
                      </Button>
                    </FieldGroup>
                  )}
                </Form>
              </SettingsSection>

              <SettingsSection title="Adresse e-mail">
                <p className="mb-6 text-sm">
                  Adresse actuelle : <strong className="break-all">{account.email}</strong>
                </p>
                <Form route="account.email.update" errorBag="email">
                  {({ errors, processing }) => (
                    <FieldGroup className="max-w-md">
                      <Field data-invalid={Boolean(errors.email)}>
                        <FieldLabel htmlFor="new-email">Nouvelle adresse e-mail</FieldLabel>
                        <Input
                          id="new-email"
                          type="email"
                          name="email"
                          autoComplete="email"
                          required
                          aria-invalid={Boolean(errors.email)}
                        />
                        {errors.email && <FieldError>{errors.email}</FieldError>}
                      </Field>
                      {account.hasPassword && (
                        <Field data-invalid={Boolean(errors.password)}>
                          <FieldLabel htmlFor="email-password">Mot de passe actuel</FieldLabel>
                          <Input
                            id="email-password"
                            type="password"
                            name="password"
                            autoComplete="current-password"
                            required
                            aria-invalid={Boolean(errors.password)}
                          />
                          {errors.password && <FieldError>{errors.password}</FieldError>}
                        </Field>
                      )}
                      <Button type="submit" disabled={processing} className="w-fit">
                        Envoyer le lien de confirmation
                      </Button>
                    </FieldGroup>
                  )}
                </Form>
              </SettingsSection>

              {(canSignInWithGoogle || account.isGoogleLinked) && (
                <SettingsSection title="Connexion Google">
                  <p className="text-sm">
                    {account.isGoogleLinked
                      ? 'Ton compte est lié à Google : « Continuer avec Google » te connecte directement.'
                      : 'Pour lier ton compte, déconnecte-toi puis choisis « Continuer avec Google » avec un compte Google qui utilise la même adresse.'}
                  </p>
                </SettingsSection>
              )}
            </SettingsGroup>

            <SettingsGroup id="security" title="Sécurité">
              <SettingsSection title="Mot de passe">
                {!account.hasPassword && (
                  <p className="mb-6 text-sm text-muted-foreground">
                    Ton compte n'a pas encore de mot de passe. Définis-en un pour pouvoir aussi te
                    connecter avec ton adresse e-mail.
                  </p>
                )}
                <Form route="account.password.update" errorBag="password">
                  {({ errors, processing }) => (
                    <FieldGroup className="max-w-md">
                      {account.hasPassword && (
                        <Field data-invalid={Boolean(errors.currentPassword)}>
                          <FieldLabel htmlFor="current-password">Mot de passe actuel</FieldLabel>
                          <Input
                            id="current-password"
                            type="password"
                            name="currentPassword"
                            autoComplete="current-password"
                            required
                            aria-invalid={Boolean(errors.currentPassword)}
                          />
                          {errors.currentPassword && (
                            <FieldError>{errors.currentPassword}</FieldError>
                          )}
                        </Field>
                      )}
                      <Field data-invalid={Boolean(errors.password)}>
                        <FieldLabel htmlFor="new-password">
                          Nouveau mot de passe (8 caractères minimum)
                        </FieldLabel>
                        <Input
                          id="new-password"
                          type="password"
                          name="password"
                          autoComplete="new-password"
                          required
                          aria-invalid={Boolean(errors.password)}
                        />
                        {errors.password && <FieldError>{errors.password}</FieldError>}
                      </Field>
                      <Field data-invalid={Boolean(errors.passwordConfirmation)}>
                        <FieldLabel htmlFor="new-password-confirmation">
                          Confirmer le nouveau mot de passe
                        </FieldLabel>
                        <Input
                          id="new-password-confirmation"
                          type="password"
                          name="passwordConfirmation"
                          autoComplete="new-password"
                          required
                          aria-invalid={Boolean(errors.passwordConfirmation)}
                        />
                        {errors.passwordConfirmation && (
                          <FieldError>{errors.passwordConfirmation}</FieldError>
                        )}
                      </Field>
                      <Button type="submit" disabled={processing} className="w-fit">
                        {account.hasPassword
                          ? 'Modifier le mot de passe'
                          : 'Définir le mot de passe'}
                      </Button>
                    </FieldGroup>
                  )}
                </Form>
              </SettingsSection>
            </SettingsGroup>

            <SettingsGroup id="notifications" title="Notifications">
              <SettingsSection
                title="Canaux"
                description={`Le point du matin, envoyé à 8 h, liste les produits proches de leur date. Les alertes de sécurité signalent toute modification sensible du compte. Quand tu lances une recette, tes autres appareils te proposent de la suivre.${isSharingKitchen ? ' Les recettes du foyer te préviennent quand un autre membre en lance une.' : ''}`}
              >
                <NotificationSettings
                  notifications={notifications}
                  pushDevices={pushDevices}
                  vapidPublicKey={vapidPublicKey}
                  isSharingKitchen={isSharingKitchen}
                />
              </SettingsSection>
              {householdAlerts.length > 1 && (
                <SettingsSection
                  title="Foyers"
                  description="Le point du matin et les recettes du foyer ne concernent que les foyers que tu suis."
                >
                  <FollowedHouseholds households={householdAlerts} />
                </SettingsSection>
              )}
            </SettingsGroup>

            <SettingsGroup id="assistants" title="Assistants">
              <SettingsSection title="Accès MCP">
                <div className="space-y-8">
                  <ConnectorGuide mcpUrl={mcpUrl} embedded />

                  {oauthConnections.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Applications connectées</p>
                      <ul className="space-y-2">
                        {oauthConnections.map((connection) => (
                          <li
                            key={connection.id}
                            className="flex items-center justify-between gap-4 rounded-md bg-muted px-4 py-3"
                          >
                            <div className="min-w-0">
                              <p className="flex items-center gap-2 text-sm font-medium">
                                <PlugIcon className="size-3.5 shrink-0 text-muted-foreground" />
                                {connection.clientName ?? 'Application inconnue'}
                              </p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                Autorisée le {formatDate(connection.createdAt)}
                                {connection.lastUsedAt
                                  ? `, utilisée le ${formatDate(connection.lastUsedAt)}`
                                  : ', jamais utilisée'}
                              </p>
                            </div>
                            <RevokeConnectionDialog connection={connection} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </SettingsSection>
            </SettingsGroup>

            <SettingsGroup id="delete-account" title="Supprimer le compte" destructive>
              <SettingsSection description="Le compte, son inventaire, sa liste de courses et ses recettes sont effacés immédiatement.">
                <Form route="account.destroy" errorBag="delete">
                  {({ errors, processing }) => (
                    <FieldGroup className="max-w-md">
                      {account.hasPassword ? (
                        <Field data-invalid={Boolean(errors.password)}>
                          <FieldLabel htmlFor="delete-password">Mot de passe</FieldLabel>
                          <Input
                            id="delete-password"
                            type="password"
                            name="password"
                            autoComplete="current-password"
                            required
                            aria-invalid={Boolean(errors.password)}
                          />
                          {errors.password && <FieldError>{errors.password}</FieldError>}
                        </Field>
                      ) : (
                        <Field data-invalid={Boolean(errors.email)}>
                          <FieldLabel htmlFor="delete-email">
                            Tape l'adresse e-mail du compte pour confirmer
                          </FieldLabel>
                          <Input
                            id="delete-email"
                            type="email"
                            name="email"
                            autoComplete="off"
                            required
                            aria-invalid={Boolean(errors.email)}
                          />
                          {errors.email && <FieldError>{errors.email}</FieldError>}
                        </Field>
                      )}
                      <Button
                        type="submit"
                        variant="destructive"
                        disabled={processing}
                        className="w-fit"
                      >
                        Supprimer mon compte
                      </Button>
                    </FieldGroup>
                  )}
                </Form>
              </SettingsSection>
            </SettingsGroup>
          </div>

          <SettingsContents
            entries={[
              ['households', 'Foyers'],
              ['profile', 'Profil'],
              ['security', 'Sécurité'],
              ['notifications', 'Notifications'],
              ['assistants', 'Assistants'],
              ['delete-account', 'Supprimer le compte'],
            ]}
          />
        </div>
      </Page>
    </>
  )
}
