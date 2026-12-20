import { Form, useRouter } from '@adonisjs/inertia/react'
import { Head, usePage } from '@inertiajs/react'
import {
  LinkIcon,
  LogOutIcon,
  MailIcon,
  PencilIcon,
  ShareIcon,
  UserMinusIcon,
  UserPlusIcon,
  XIcon,
} from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { format } from '#utils/dates'
import { type Data } from '@generated/data'
import { client } from '~/client'
import { ConfirmDeleteDialog } from '~/components/confirm_delete_dialog'
import { CopyButton } from '~/components/copy_button'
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
import { Input } from '~/components/ui/input'
import { Switch } from '~/components/ui/switch'
import { ExpiryWarningSettings } from '~/inventory/expiry_warning_settings'
import { type InertiaProps } from '~/types'

type PageProps = InertiaProps<{
  details: Data.Households.HouseholdDetails
  canManage: boolean
  expiryWarnings: Data.Inventory.ExpiryWarning[]
  isFollowed: boolean
  invitationLink?: string
}>

function RenameDialog({ details }: { details: Data.Households.HouseholdDetails }) {
  const [isOpen, setOpen] = useState(false)

  return (
    <DialogSheet open={isOpen} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Renommer le foyer"
            className="text-muted-foreground"
          />
        }
      >
        <PencilIcon />
      </DialogTrigger>
      <DialogSheetContent>
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">Renommer le foyer</DialogTitle>
        </DialogHeader>
        <Form
          route="households.update"
          routeParams={{ household: details.id }}
          errorBag="name"
          options={{ preserveScroll: true }}
          onSuccess={() => setOpen(false)}
          className="flex flex-col gap-5"
        >
          {({ errors, processing }) => (
            <>
              <SettingsInput
                id="household-name"
                name="name"
                label="Nom du foyer"
                defaultValue={details.name}
                required
                error={errors.name}
              />
              <div className="flex flex-wrap justify-end gap-2">
                <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
                <Button type="submit" disabled={processing}>
                  Enregistrer
                </Button>
              </div>
            </>
          )}
        </Form>
      </DialogSheetContent>
    </DialogSheet>
  )
}

/**
 * A card of the members grid: a member, a pending invitation, or the
 * button that invites.
 */
function MemberCard({
  avatar,
  label,
  value,
  isPending,
  children,
}: {
  avatar: ReactNode
  label: ReactNode
  value: string
  isPending?: boolean
  children?: ReactNode
}) {
  return (
    <li
      data-pending={isPending ? '' : undefined}
      className="flex min-w-0 flex-col gap-3 rounded-[4px_4px_12px_4px] bg-card px-5 pt-5.5 pb-4.5 shadow-[0_0_0_1px_var(--color-border),0_12px_20px_-14px_rgb(41_35_30/0.6)] data-pending:border-[1.5px] data-pending:border-dashed data-pending:border-input data-pending:bg-transparent data-pending:shadow-none max-sm:p-4"
    >
      <div className="flex min-w-0 items-center gap-3">
        {avatar}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] leading-snug font-semibold">{label}</p>
          <p className="truncate text-sm text-muted-foreground">{value}</p>
        </div>
      </div>
      {children && (
        <div className="mt-auto flex min-h-10 items-center justify-between gap-2 max-sm:min-h-0">
          {children}
        </div>
      )}
    </li>
  )
}

function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-5.5 items-center rounded-md bg-muted px-2 text-xs font-semibold whitespace-nowrap text-muted-foreground">
      {children}
    </span>
  )
}

function InvitationLink({ url }: { url: string }) {
  return (
    <div className="flex flex-col gap-5">
      <p className="font-semibold">Copie ce lien maintenant : il ne sera plus affiché.</p>
      <Input
        readOnly
        value={url}
        aria-label="Lien d'invitation"
        onFocus={(event) => event.target.select()}
      />
      <div className="flex flex-wrap gap-2">
        <CopyButton text={() => url} label="Copier le lien" variant="default" />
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
      <p className="text-muted-foreground">
        Toute personne qui l'ouvre pendant 7 jours peut rejoindre le foyer.
      </p>
    </div>
  )
}

function InviteDialog({
  details,
  invitationLink,
}: {
  details: Data.Households.HouseholdDetails
  invitationLink?: string
}) {
  const [isOpen, setOpen] = useState(false)
  const routeParams = { household: details.id }

  return (
    <DialogSheet open={isOpen} onOpenChange={setOpen}>
      <li className="flex">
        <DialogTrigger className="flex min-h-35 flex-1 items-center justify-center gap-2.5 rounded-[4px_4px_12px_4px] border-[1.5px] border-dashed border-input text-[15px] font-bold text-primary hover:bg-card/60 max-sm:min-h-18">
          <UserPlusIcon aria-hidden className="size-5" />
          Inviter quelqu'un
        </DialogTrigger>
      </li>
      <DialogSheetContent>
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">
            {invitationLink ? "Lien d'invitation" : `Inviter dans ${details.name}`}
          </DialogTitle>
        </DialogHeader>
        {invitationLink ? (
          <InvitationLink url={invitationLink} />
        ) : (
          <div className="flex flex-col gap-5">
            <Form
              route="households.invitations.store"
              routeParams={routeParams}
              errorBag="invitation"
              options={{ preserveScroll: true }}
              onSuccess={() => setOpen(false)}
              className="flex flex-col gap-5"
            >
              {({ errors, processing }) => (
                <>
                  <SettingsInput
                    id="invitation-email"
                    type="email"
                    name="email"
                    label="Adresse e-mail"
                    autoComplete="off"
                    required
                    error={errors.email}
                  />
                  <Button type="submit" disabled={processing} className="w-full">
                    <MailIcon data-icon="inline-start" />
                    Envoyer l'invitation
                  </Button>
                </>
              )}
            </Form>
            <div className="flex items-center gap-3 text-[13px] font-semibold text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
              ou
            </div>
            <Form
              route="households.invitation_links.store"
              routeParams={routeParams}
              options={{ preserveScroll: true }}
            >
              {({ processing }) => (
                <Button type="submit" variant="outline" disabled={processing} className="w-full">
                  <LinkIcon data-icon="inline-start" />
                  Créer un lien à partager
                </Button>
              )}
            </Form>
            <p className="text-muted-foreground">
              Le lien ouvre {details.name} à toute personne qui le reçoit, pendant 7 jours.
            </p>
          </div>
        )}
      </DialogSheetContent>
    </DialogSheet>
  )
}

function Members({
  details,
  canManage,
  invitationLink,
}: {
  details: Data.Households.HouseholdDetails
  canManage: boolean
  invitationLink?: string
}) {
  const { user } = usePage().props
  const router = useRouter()

  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(15.5rem,1fr))] gap-x-5 gap-y-6 max-sm:gap-4">
      {details.members.map((member, index) => (
        <MemberCard
          key={member.id}
          avatar={
            <span
              aria-hidden
              data-swatch={
                (['mustard', 'sage', 'cornflower', 'tomato', 'cinnamon'] as const)[index % 5]
              }
              className="magnet grid size-13 shrink-0 place-items-center text-xl font-extrabold"
            >
              {member.name.charAt(0).toUpperCase()}
            </span>
          }
          label={
            <>
              {member.name}
              {member.email === user?.email && (
                <span className="font-normal text-muted-foreground"> (toi)</span>
              )}
            </>
          }
          value={member.email}
        >
          {member.isCreator && <Badge>Gère le foyer</Badge>}
          {canManage && !member.isCreator && (
            <ConfirmDeleteDialog
              title={`Retirer ${member.name} du foyer ?`}
              description={`${member.name} n'aura plus accès au garde-manger, à la liste de courses ni aux recettes de ${details.name}. Ce que ${member.name} y a ajouté reste au foyer.`}
              confirmLabel={`Retirer ${member.name}`}
              onConfirm={() =>
                router.delete(
                  {
                    route: 'households.members.destroy',
                    routeParams: { household: details.id, id: member.id },
                  },
                  { preserveScroll: true }
                )
              }
              trigger={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Retirer ${member.name}`}
                  className="ml-auto"
                >
                  <UserMinusIcon className="text-muted-foreground" />
                </Button>
              }
            />
          )}
        </MemberCard>
      ))}
      {canManage &&
        details.invitations.map((invitation) => (
          <MemberCard
            key={invitation.id}
            isPending
            avatar={
              <span
                aria-hidden
                className="grid size-13 shrink-0 place-items-center rounded-full border-[1.5px] border-dashed border-input text-muted-foreground"
              >
                {invitation.email ? (
                  <MailIcon className="size-5" />
                ) : (
                  <LinkIcon className="size-5" />
                )}
              </span>
            }
            label={invitation.email ?? "Lien d'invitation"}
            value={`Invitation jusqu'au ${format(invitation.expiresAt, 'd MMM')}`}
          >
            <Badge>En attente</Badge>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Annuler l'invitation ${invitation.email ?? 'par lien'}`}
              onClick={() =>
                router.delete(
                  {
                    route: 'households.invitations.destroy',
                    routeParams: { household: details.id, id: invitation.id },
                  },
                  { preserveScroll: true }
                )
              }
            >
              <XIcon className="text-muted-foreground" />
            </Button>
          </MemberCard>
        ))}
      {canManage && <InviteDialog details={details} invitationLink={invitationLink} />}
    </ul>
  )
}

function FollowSwitch({
  details,
  isFollowed,
}: {
  details: Data.Households.HouseholdDetails
  isFollowed: boolean
}) {
  const router = useRouter()

  return (
    <SettingsRow label={<label htmlFor="household-alerts">Alertes de ce foyer</label>}>
      <Switch
        id="household-alerts"
        checked={isFollowed}
        onCheckedChange={(checked) =>
          router.visit(
            {
              route: 'account.notifications.households.update',
              routeParams: { household: details.id },
            },
            { preserveScroll: true, preserveState: true, data: { isFollowed: checked } }
          )
        }
      />
    </SettingsRow>
  )
}

function LeaveHousehold({ details }: { details: Data.Households.HouseholdDetails }) {
  const router = useRouter()
  const isLastMember = details.members.length === 1

  return (
    <SettingsCard destructive>
      <SettingsRow
        label="Quitter le foyer"
        value={
          isLastMember
            ? 'Tu es le dernier membre : le foyer sera supprimé.'
            : "Tu n'auras plus accès à son garde-manger, sa liste de courses ni ses recettes."
        }
      >
        <ConfirmDeleteDialog
          title={`Quitter ${details.name} ?`}
          description={
            isLastMember
              ? 'Tu es le dernier membre : le foyer est supprimé avec son garde-manger, sa liste de courses et ses recettes.'
              : "Tu n'auras plus accès à son garde-manger, sa liste de courses ni ses recettes. Ce que tu y as ajouté reste au foyer. Pour revenir, il faudra une nouvelle invitation."
          }
          confirmLabel="Quitter le foyer"
          onConfirm={() =>
            router.delete({
              route: 'households.membership.destroy',
              routeParams: { household: details.id },
            })
          }
          trigger={
            <Button variant="destructive">
              <LogOutIcon data-icon="inline-start" />
              Quitter le foyer
            </Button>
          }
        />
      </SettingsRow>
    </SettingsCard>
  )
}

export default function ShowHousehold({
  details,
  canManage,
  expiryWarnings,
  isFollowed,
  invitationLink,
}: PageProps) {
  const { households = [] } = usePage().props
  const memberCount = details.members.length

  return (
    <>
      <Head title={details.name} />
      <Page>
        <PageHeader
          title={details.name}
          titleAction={canManage && <RenameDialog details={details} />}
          meta={`${memberCount} ${memberCount > 1 ? 'membres' : 'membre'}`}
        />
        <div className="flex flex-col gap-10">
          {!details.hasCreator && (
            <div className="relative max-w-140 rounded-[3px_3px_10px_3px] bg-muted px-5.5 pt-6 pb-5 shadow-[0_10px_18px_-12px_rgb(41_35_30/0.75)]">
              <span
                aria-hidden
                data-swatch="neutral"
                className="magnet absolute -top-2.25 left-1/2 size-5 -translate-x-1/2"
              />
              <p className="text-[15px] leading-snug font-semibold">
                Plus personne ne gère ce foyer
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Son créateur a supprimé son compte : personne ne peut inviter ni changer les délais.
              </p>
            </div>
          )}
          <SettingsSection id="members" title="Membres">
            <Members details={details} canManage={canManage} invitationLink={invitationLink} />
          </SettingsSection>
          <div className="grid items-start gap-x-8 gap-y-10 lg:grid-cols-2">
            <SettingsSection id="alerts" title="Alertes de péremption">
              <SettingsCard>
                <ExpiryWarningSettings warnings={expiryWarnings} isReadOnly={!canManage} />
                {households.length > 1 && (
                  <FollowSwitch details={details} isFollowed={isFollowed} />
                )}
              </SettingsCard>
            </SettingsSection>
            <SettingsSection id="for-me" title="Pour moi">
              <SettingsCard>
                <SettingsLinkRow
                  href={`${client.urlFor('account.show')}#notifications`}
                  label="E-mail et appareils"
                  value="Dans Compte"
                />
              </SettingsCard>
            </SettingsSection>
          </div>
          {!canManage && <LeaveHousehold details={details} />}
        </div>
      </Page>
    </>
  )
}
