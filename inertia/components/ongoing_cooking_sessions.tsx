import { Link } from '@adonisjs/inertia/react';
import { CookingPotIcon } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { type OngoingCookingSession } from '~/lib/cooking_types';
import { useTranslate } from '~/lib/translate';

export function OngoingCookingSessions({ sessions }: { sessions: OngoingCookingSession[] }) {
	const t = useTranslate();

	if (sessions.length === 0) {
		return null;
	}

	return (
		<ul aria-label={t('cooking.ongoing')} className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
			{sessions.map(({ code, recipeTitle, currentStepIndex, stepCount, startedBy }) => (
				<li key={code} className="flex flex-col overflow-hidden pinned bg-card">
					<div className="flex items-center gap-3 px-4 py-3">
						<CookingPotIcon aria-hidden className="size-5 shrink-0 text-primary max-sm:hidden" />
						<div className="min-w-0 flex-1">
							<p className="truncate text-lg leading-snug font-extrabold tracking-tight font-stretch-80%">
								{recipeTitle}
							</p>
							<p className="truncate text-sm text-muted-foreground tabular-nums">
								{currentStepIndex === -1
									? t('common.ingredients')
									: t('cooking.step_of', { number: currentStepIndex + 1, total: stepCount })}
								{startedBy && t('cooking.started_by', { name: startedBy })}
							</p>
						</div>
						<Button render={<Link route="cooking.show" routeParams={{ code }} />}>
							{startedBy ? t('cooking.join.action') : t('cooking.resume')}
						</Button>
					</div>
					<div aria-hidden className="mt-auto flex gap-0.5">
						{Array.from({ length: stepCount }, (_, index) => (
							<span
								key={index}
								data-reached={index <= currentStepIndex ? '' : undefined}
								className="h-1 flex-1 bg-secondary data-reached:bg-tomato"
							/>
						))}
					</div>
				</li>
			))}
		</ul>
	);
}
