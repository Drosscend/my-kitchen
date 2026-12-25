import { PlayIcon, RotateCcwIcon, SquareIcon } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { type TimerState } from '~/lib/cooking_types';
import { formatTimer } from '~/lib/recipe_format';
import { useTranslate } from '~/lib/translate';

interface RecipeTimerProps {
	id: string;
	duration: number;
	timer?: TimerState;
	onStart: (id: string, duration: number) => void;
	onStop: (id: string) => void;
	onReset: (id: string) => void;
}

export function RecipeTimer({ id, duration, timer, onStart, onStop, onReset }: RecipeTimerProps) {
	const t = useTranslate();
	const isRunning = timer?.isRunning ?? false;
	const isPaused = timer !== undefined && !timer.isRunning && timer.remaining > 0;
	const isDone = timer !== undefined && timer.remaining === 0;
	const remaining = timer?.remaining ?? duration;

	function mainControl() {
		if (isDone) {
			return { label: t('recipes.timer.done'), icon: RotateCcwIcon, action: () => onReset(id) };
		}

		if (isRunning) {
			return { label: t('recipes.timer.pause'), icon: SquareIcon, action: () => onStop(id) };
		}

		return {
			label: t(isPaused ? 'recipes.timer.resume' : 'recipes.timer.start'),
			icon: PlayIcon,
			action: () => onStart(id, duration),
		};
	}

	const main = mainControl();

	const MainIcon = main.icon;

	return (
		<div className="flex items-center justify-center gap-3 border-t px-4 py-3">
			<Button
				size="lg"
				variant={isDone ? 'secondary' : 'outline'}
				data-done={isDone}
				className="h-16 w-full max-w-72 shrink gap-4 rounded-xl border-2 data-[done=false]:border-primary/40 data-[done=false]:text-primary data-[done=false]:hover:bg-primary/10 data-[done=false]:hover:text-primary"
				onClick={main.action}
			>
				<span className="text-4xl font-bold font-stretch-80% tabular-nums sm:text-5xl">{formatTimer(remaining)}</span>
				<span className="flex items-center gap-2 text-base">
					<MainIcon className="size-5" /> {main.label}
				</span>
			</Button>
			{(isRunning || isPaused) && (
				<Button
					size="icon-lg"
					variant="ghost"
					className="size-14 shrink-0 rounded-xl text-muted-foreground [&_svg]:size-6"
					aria-label={t('recipes.timer.reset')}
					onClick={() => onReset(id)}
				>
					<RotateCcwIcon />
				</Button>
			)}
		</div>
	);
}
