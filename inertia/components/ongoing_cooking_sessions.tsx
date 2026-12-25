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
		<section aria-labelledby="ongoing-cooking-sessions" className="mb-8 flex flex-col gap-3">
			<h2 id="ongoing-cooking-sessions" className="text-xl">
				{t('cooking.ongoing')}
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
								{session.currentStepIndex === -1
									? t('common.ingredients')
									: t('cooking.step_of', { number: session.currentStepIndex + 1, total: session.stepCount })}
								{session.startedBy && t('cooking.started_by', { name: session.startedBy })}
							</p>
						</div>
						<Button variant="outline" render={<Link route="cooking.show" routeParams={{ code: session.code }} />}>
							{t('cooking.resume')}
						</Button>
					</li>
				))}
			</ul>
		</section>
	);
}
