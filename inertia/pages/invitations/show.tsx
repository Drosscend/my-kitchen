import { Form, Link } from '@adonisjs/inertia/react'
import { Head } from '@inertiajs/react'
import { format } from '#utils/dates'
import { type Data } from '@generated/data'
import { AuthShell } from '~/components/auth_shell'
import { Button } from '~/components/ui/button'
import { type InertiaProps } from '~/types'

type PageProps = InertiaProps<{
  token: string
  status: 'expired' | 'guest' | 'unverified' | 'member' | 'invited'
  invitation: Data.Households.Invitation | null
}>

export default function ShowInvitation({ token, status, invitation }: PageProps) {
  if (!invitation) {
    return (
      <>
        <Head title="Invitation expirée" />
        <AuthShell title="Invitation expirée">
          <p className="text-sm">
            Ce lien d'invitation n'est plus valable : il a expiré ou a été annulé. Demande un
            nouveau lien à la personne qui t'a invité.
          </p>
          <Button
            nativeButton={false}
            size="lg"
            className="mt-6 w-full"
            render={<Link route="home" />}
          >
            Retour à l'accueil
          </Button>
        </AuthShell>
      </>
    )
  }

  return (
    <>
      <Head title={`Rejoindre ${invitation.householdName}`} />
      <AuthShell
        title={`Rejoindre ${invitation.householdName}`}
        footer={`Invitation valable jusqu'au ${format(invitation.expiresAt, 'd MMMM yyyy')}`}
      >
        <p className="text-sm">
          {invitation.inviterName} t'invite à partager le garde-manger, la liste de courses et les
          recettes de ce foyer. Tu gardes ton propre foyer : rien de ce qu'il contient n'est
          mélangé.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          {status === 'guest' && (
            <>
              <Button nativeButton={false} size="lg" render={<Link route="new_account.create" />}>
                Créer un compte
              </Button>
              <Button
                nativeButton={false}
                variant="outline"
                size="lg"
                render={<Link route="session.create" />}
              >
                J'ai déjà un compte
              </Button>
            </>
          )}

          {status === 'unverified' && (
            <>
              <p className="text-sm text-muted-foreground">
                Confirme d'abord ton adresse e-mail avec le lien reçu à l'inscription, puis reviens
                ici.
              </p>
              <Button nativeButton={false} size="lg" render={<Link route="verification.notice" />}>
                Confirmer mon adresse
              </Button>
            </>
          )}

          {status === 'member' && (
            <>
              <p className="text-sm text-muted-foreground">Tu fais déjà partie de ce foyer.</p>
              <Button
                nativeButton={false}
                size="lg"
                render={
                  <Link
                    route="inventory.index"
                    routeParams={{ household: invitation.householdId }}
                  />
                }
              >
                Ouvrir le foyer
              </Button>
            </>
          )}

          {status === 'invited' && (
            <>
              <Form route="invitations.accept" routeParams={{ token }}>
                {({ processing }) => (
                  <Button type="submit" size="lg" disabled={processing} className="w-full">
                    Rejoindre le foyer
                  </Button>
                )}
              </Form>
              <Button
                nativeButton={false}
                variant="outline"
                size="lg"
                render={<Link route="home" />}
              >
                Plus tard
              </Button>
            </>
          )}
        </div>
      </AuthShell>
    </>
  )
}
