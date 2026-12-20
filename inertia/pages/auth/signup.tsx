import { Form, Link } from '@adonisjs/inertia/react'
import { Head } from '@inertiajs/react'
import { client } from '~/client'
import { AuthShell } from '~/components/auth_shell'
import { GoogleSignIn } from '~/components/google_sign_in'
import { Button } from '~/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { trackEvent } from '~/track_event'
import { type InertiaProps } from '~/types'

type PageProps = InertiaProps<{
  canSignInWithGoogle: boolean
}>

export default function Signup({ canSignInWithGoogle }: PageProps) {
  return (
    <>
      <Head title="Créer un compte" />
      <AuthShell
        title="Créer un compte"
        footer={
          <>
            Déjà un compte ?{' '}
            <Link route="session.create" className="font-medium text-primary hover:underline">
              Se connecter
            </Link>
          </>
        }
      >
        {canSignInWithGoogle && <GoogleSignIn />}
        <Form route="new_account.store" onStart={() => trackEvent('signup-submit')}>
          {({ errors, processing }) => (
            <FieldGroup>
              <Field data-invalid={Boolean(errors.name)}>
                <FieldLabel htmlFor="name">Prénom</FieldLabel>
                <Input
                  id="name"
                  type="text"
                  name="name"
                  autoComplete="given-name"
                  required
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <FieldError>{errors.name}</FieldError>}
              </Field>

              <Field data-invalid={Boolean(errors.email)}>
                <FieldLabel htmlFor="email">Adresse e-mail</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && <FieldError>{errors.email}</FieldError>}
              </Field>

              <Field data-invalid={Boolean(errors.password)}>
                <FieldLabel htmlFor="password">Mot de passe (8 caractères minimum)</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  required
                  aria-invalid={Boolean(errors.password)}
                />
                {errors.password && <FieldError>{errors.password}</FieldError>}
              </Field>

              <Field data-invalid={Boolean(errors.passwordConfirmation)}>
                <FieldLabel htmlFor="passwordConfirmation">Confirmer le mot de passe</FieldLabel>
                <Input
                  id="passwordConfirmation"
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

              <Button type="submit" size="lg" disabled={processing} className="w-full">
                Créer mon compte
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                En créant un compte, tu acceptes les{' '}
                <Link
                  href={`${client.urlFor('legal.show')}#conditions`}
                  className="underline hover:text-primary"
                >
                  conditions d'utilisation
                </Link>{' '}
                et la{' '}
                <Link
                  href={`${client.urlFor('legal.show')}#confidentialite`}
                  className="underline hover:text-primary"
                >
                  politique de confidentialité
                </Link>
                .
              </p>
            </FieldGroup>
          )}
        </Form>
      </AuthShell>
    </>
  )
}
