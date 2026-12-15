import { PlayIcon, RotateCcwIcon, SquareIcon } from 'lucide-react'
import { Button } from '~/components/ui/button'
import { type TimerState } from '~/cooking/types'
import { formatTimer } from '~/recipes/format'

interface RecipeTimerProps {
  id: string
  duration: number
  timer?: TimerState
  onStart: (id: string, duration: number) => void
  onStop: (id: string) => void
  onReset: (id: string) => void
}

export function RecipeTimer({ id, duration, timer, onStart, onStop, onReset }: RecipeTimerProps) {
  const isRunning = timer?.isRunning ?? false
  const isPaused = timer !== undefined && !timer.isRunning && timer.remaining > 0
  const isDone = timer !== undefined && timer.remaining === 0
  const remaining = timer?.remaining ?? duration

  const main = isDone
    ? { label: 'Terminé !', icon: RotateCcwIcon, action: () => onReset(id) }
    : isRunning
      ? { label: 'Pause', icon: SquareIcon, action: () => onStop(id) }
      : isPaused
        ? { label: 'Reprendre', icon: PlayIcon, action: () => onStart(id, duration) }
        : { label: 'Démarrer', icon: PlayIcon, action: () => onStart(id, duration) }
  const MainIcon = main.icon

  return (
    <div className="flex items-center justify-center gap-3 border-t px-4 py-3">
      <Button
        size="lg"
        variant={isDone ? 'secondary' : 'outline'}
        data-done={isDone}
        className="h-16 w-full max-w-72 gap-4 rounded-xl border-2 data-[done=false]:border-primary/40 data-[done=false]:text-primary data-[done=false]:hover:bg-primary/10 data-[done=false]:hover:text-primary"
        onClick={main.action}
      >
        <span className="text-4xl font-bold tabular-nums font-stretch-80% sm:text-5xl">
          {formatTimer(remaining)}
        </span>
        <span className="flex items-center gap-2 text-base">
          <MainIcon className="size-5" /> {main.label}
        </span>
      </Button>
      {(isRunning || isPaused) && (
        <Button
          size="icon-lg"
          variant="ghost"
          className="size-14 shrink-0 rounded-xl text-muted-foreground [&_svg]:size-6"
          aria-label="Réinitialiser le chrono"
          onClick={() => onReset(id)}
        >
          <RotateCcwIcon />
        </Button>
      )}
    </div>
  )
}
