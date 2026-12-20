import { Link } from '@adonisjs/inertia/react'
import { CookingPotIcon } from 'lucide-react'
import { Button } from '~/components/ui/button'
import { type OngoingCookingSession } from '~/cooking/types'

function progressOf(session: OngoingCookingSession) {
  return session.currentStepIndex === -1
    ? 'Ingrédients'
    : `Étape ${session.currentStepIndex + 1} / ${session.stepCount}`
}

export function OngoingCookingSessions({ sessions }: { sessions: OngoingCookingSession[] }) {
  if (sessions.length === 0) {
    return null
  }

  return (
    <section aria-labelledby="ongoing-cooking-sessions" className="mb-8 flex flex-col gap-3">
      <h2 id="ongoing-cooking-sessions" className="text-xl">
        En cours
      </h2>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {sessions.map((session) => (
          <li
            key={session.code}
            className="flex items-center gap-3 rounded-xl border-2 border-primary/30 bg-card py-3 pr-3 pl-4"
          >
            <CookingPotIcon aria-hidden className="size-5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{session.recipeTitle}</p>
              <p className="truncate text-sm text-muted-foreground tabular-nums">
                {progressOf(session)}
                {session.startedBy && ` · lancée par ${session.startedBy}`}
              </p>
            </div>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link route="cooking.show" routeParams={{ code: session.code }} />}
            >
              Reprendre
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
