import { Form, useRouter } from '@adonisjs/inertia/react'
import { Head, usePage } from '@inertiajs/react'
import { LinkIcon, LogOutIcon, MailIcon, ShareIcon, UserMinusIcon, XIcon } from 'lucide-react'
import { format } from '#utils/dates'
import { type Data } from '@generated/data'
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog'
import { CopyButton } from '~/components/copy_button'
import { Page, PageHeader } from '~/components/page'
import { SettingsContents, SettingsGroup, SettingsSection } from '~/components/settings'
import { Button } from '~/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { ExpiryWarningSettings } from '~/inventory/expiry_warning_settings'
import { type InertiaProps } from '~/types'

type PageProps = InertiaProps<{
  details: Data.Households.HouseholdDetails
  canManage: boolean
  expiryWarnings: Data.Inventory.ExpiryWarning[]
  invitationLink?: string
}>

function formatDate(value: string) {
  return format(value, 'd MMM yyyy')
}

function RemoveMemberDialog({
  householdId,
  member,
}: {
  householdId: string
  member: Data.Households.HouseholdDetails['members'][number]
}) {
  const router = useRouter()

  return (
    <ConfirmDeleteDialog
      title={`Retirer ${member.name} du foyer ?`}
      description={`${member.name} n'aura plus accès au garde-manger, à la liste de courses ni aux recettes de ce foyer. Ce que ${member.name} y a ajouté reste au foyer. Pour revenir, il faudra une nouvelle invitation.`}
      confirmLabel="Retirer"
      onConfirm={() =>
        router.delete(
          {
            route: 'households.members.destroy',
            routeParams: { household: householdId, id: member.id },
          },
          { preserveScroll: true }
        )
      }
      trigger={
        <Button variant="ghost" size="icon" aria-label={`Retirer ${member.name}`}>
          <UserMinusIcon className="text-muted-foreground" />
        </Button>
      }
    />
  )
}

function LeaveHousehold({ details }: { details: Data.Households.HouseholdDetails }) {
  const router = useRouter()
  const isLastMember = details.members.length === 1
  const consequence = isLastMember
    ? 'Tu es le dernier membre : le foyer est supprimé avec son garde-manger, sa liste de courses et ses recettes.'
    : "Tu n'auras plus accès à son garde-manger, sa liste de courses ni ses recettes. Ce que tu y as ajouté reste au foyer. Pour revenir, il faudra une nouvelle invitation."

  return (
    <SettingsSection description={consequence}>
      <ConfirmDeleteDialog
        title={`Quitter ${details.name} ?`}
        description={consequence}
        confirmLabel="Quitter"
        onConfirm={() =>
          router.delete({
            route: 'households.membership.destroy',
            routeParams: { household: details.id },
          })
        }
        trigger={
          <Button variant="destructive" className="w-fit">
            <LogOutIcon data-icon="inline-start" />
            Quitter le foyer
          </Button>
        }
      />
    </SettingsSection>
  )
}

function Members({
  details,
  canManage,
}: {
  details: Data.Households.HouseholdDetails
  canManage: boolean
}) {
  const { user } = usePage().props

  return (
    <SettingsSection
      description={
        details.hasCreator
          ? 'Tous les membres gèrent le garde-manger, la liste de courses et les recettes. Le créateur gère aussi le foyer : son nom, ses invitations et ses alertes.'
          : 'Le créateur de ce foyer a supprimé son compte : les membres gardent son contenu, mais plus personne ne peut inviter ni changer ses réglages.'
      }
    >
      <ul className="space-y-2">
        {details.members.map((member) => (
          <li
            key={member.id}
            className="flex items-center justify-between gap-4 rounded-md bg-muted px-4 py-3 data-removable:py-2 data-removable:pr-2"
            data-removable={canManage && !member.isCreator ? '' : undefined}
          >
            <div className="min-w-0">
              <p className="text-sm font-medium">
                {member.name}
                {member.email === user?.email && (
                  <span className="font-normal text-muted-foreground"> (toi)</span>
                )}
              </p>
              <p className="mt-1 truncate text-xs text-muted-foreground">{member.email}</p>
            </div>
            {member.isCreator && <span className="text-xs text-muted-foreground">Créateur</span>}
            {canManage && !member.isCreator && (
              <RemoveMemberDialog householdId={details.id} member={member} />
            )}
          </li>
        ))}
      </ul>
    </SettingsSection>
  )
}

function InvitationLink({ url }: { url: string }) {
  return (
    <div className="space-y-3 rounded-md bg-muted p-4">
      <p className="text-sm font-medium">Copie ce lien maintenant : il ne sera plus affiché.</p>
      <Input
        readOnly
        value={url}
        aria-label="Lien d'invitation"
        onFocus={(event) => event.target.select()}
      />
      <div className="flex flex-wrap gap-2">
        <CopyButton text={() => url} label="Copier le lien" />
        {'share' in navigator && (
          <Button
            variant="outline"
            onClick={() =>
              navigator
                .share({ title: 'Rejoins mon foyer sur Mon Garde-Manger', url })
                .catch(() => {})
            }
          >
            <ShareIcon data-icon="inline-start" />
            Partager
          </Button>
        )}
      </div>
    </div>
  )
}

function Invitations({
  details,
  invitationLink,
}: {
  details: Data.Households.HouseholdDetails
  invitationLink?: string
}) {
  const router = useRouter()
  const routeParams = { household: details.id }

  return (
    <>
      <SettingsSection
        title="Par e-mail"
        description="La personne reçoit un lien valable 7 jours. Sans compte, elle pourra en créer un. Si elle a déjà un compte, l'invitation l'attend aussi dans sa page Compte."
      >
        <Form
          route="households.invitations.store"
          routeParams={routeParams}
          errorBag="invitation"
          resetOnSuccess
        >
          {({ errors, processing }) => (
            <FieldGroup className="max-w-md">
              <Field data-invalid={Boolean(errors.email)}>
                <FieldLabel htmlFor="invitation-email">Adresse e-mail</FieldLabel>
                <Input
                  id="invitation-email"
                  type="email"
                  name="email"
                  autoComplete="off"
                  required
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && <FieldError>{errors.email}</FieldError>}
              </Field>
              <Button type="submit" disabled={processing} className="w-fit">
                <MailIcon data-icon="inline-start" />
                Envoyer l'invitation
              </Button>
            </FieldGroup>
          )}
        </Form>
      </SettingsSection>

      <SettingsSection
        title="Par lien"
        description="Un lien à envoyer toi-même, par message. Toute personne qui l'ouvre pendant 7 jours peut rejoindre le foyer : ne le partage qu'avec tes proches."
      >
        {invitationLink ? (
          <InvitationLink url={invitationLink} />
        ) : (
          <Form route="households.invitation_links.store" routeParams={routeParams}>
            {({ processing }) => (
              <Button type="submit" variant="outline" disabled={processing}>
                <LinkIcon data-icon="inline-start" />
                Créer un lien
              </Button>
            )}
          </Form>
        )}
      </SettingsSection>

      {details.invitations.length > 0 && (
        <SettingsSection title="En attente">
          <ul className="space-y-2">
            {details.invitations.map((invitation) => (
              <li
                key={invitation.id}
                className="flex items-center justify-between gap-4 rounded-md bg-muted py-2 pr-2 pl-4"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-medium">
                    {invitation.email ? (
                      <MailIcon className="size-3.5 shrink-0 text-muted-foreground" />
                    ) : (
                      <LinkIcon className="size-3.5 shrink-0 text-muted-foreground" />
                    )}
                    <span className="truncate">{invitation.email ?? "Lien d'invitation"}</span>
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Valable jusqu'au {formatDate(invitation.expiresAt)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Annuler l'invitation ${invitation.email ?? 'par lien'}`}
                  onClick={() =>
                    router.delete(
                      {
                        route: 'households.invitations.destroy',
                        routeParams: { ...routeParams, id: invitation.id },
                      },
                      { preserveScroll: true }
                    )
                  }
                >
                  <XIcon className="text-muted-foreground" />
                </Button>
              </li>
            ))}
          </ul>
        </SettingsSection>
      )}
    </>
  )
}

export default function ShowHousehold({
  details,
  canManage,
  expiryWarnings,
  invitationLink,
}: PageProps) {
  const memberCount = details.members.length
  const contents: [id: string, title: string][] = [['members', 'Membres']]

  if (canManage) {
    contents.push(['invite', 'Inviter'])
  }

  contents.push(['settings', 'Réglages'])

  if (!canManage) {
    contents.push(['leave', 'Quitter le foyer'])
  }

  return (
    <>
      <Head title={details.name} />
      <Page>
        <PageHeader
          title={details.name}
          meta={`${memberCount} ${memberCount > 1 ? 'membres' : 'membre'}`}
        />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_13rem] lg:gap-14">
          <div className="min-w-0 space-y-12">
            <SettingsGroup id="members" title="Membres">
              <Members details={details} canManage={canManage} />
            </SettingsGroup>

            {canManage && (
              <SettingsGroup id="invite" title="Inviter">
                <Invitations details={details} invitationLink={invitationLink} />
              </SettingsGroup>
            )}

            <SettingsGroup id="settings" title="Réglages">
              {canManage && (
                <SettingsSection title="Nom">
                  <Form
                    route="households.update"
                    routeParams={{ household: details.id }}
                    errorBag="name"
                    options={{ preserveScroll: true }}
                  >
                    {({ errors, processing }) => (
                      <FieldGroup className="max-w-md">
                        <Field data-invalid={Boolean(errors.name)}>
                          <FieldLabel htmlFor="household-name">Nom du foyer</FieldLabel>
                          <Input
                            id="household-name"
                            name="name"
                            defaultValue={details.name}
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
              )}
              <SettingsSection
                title="Alertes de péremption"
                description={
                  <>
                    Nombre de jours avant la date à partir duquel un produit est signalé. « Se gâte
                    » s'applique aux produits frais et aux DLC, « Longue conservation » aux DDM des
                    produits qui se gardent.
                    {!canManage && ' Seul le créateur du foyer peut les modifier.'}
                  </>
                }
              >
                <ExpiryWarningSettings warnings={expiryWarnings} isReadOnly={!canManage} />
              </SettingsSection>
            </SettingsGroup>

            {!canManage && (
              <SettingsGroup id="leave" title="Quitter le foyer" destructive>
                <LeaveHousehold details={details} />
              </SettingsGroup>
            )}
          </div>

          <SettingsContents entries={contents} />
        </div>
      </Page>
    </>
  )
}
