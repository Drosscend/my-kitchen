import { Link } from '@adonisjs/inertia/react'
import { Button } from '~/components/ui/button'

export function SignupActions() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        size="lg"
        className="h-13 px-6 text-base"
        nativeButton={false}
        render={<Link route="new_account.create" />}
      >
        Créer mon garde-manger
      </Button>
      <Button
        variant="outline"
        size="lg"
        className="h-13 bg-card px-6 text-base"
        nativeButton={false}
        render={<Link route="session.create" />}
      >
        J'ai déjà un compte
      </Button>
    </div>
  )
}
