import { usePage } from '@inertiajs/react';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, QrCodeIcon, TimerIcon, XIcon } from 'lucide-react';
import * as m from 'motion/react-m';
import { type ReactNode } from 'react';
import { RecipeTimer } from '~/components/recipe_timer';
import { Button } from '~/components/ui/button';
import { type ActiveTimers } from '~/lib/cooking_types';
import { formatIngredient, formatTimer, ingredientsByRef, resolveStep } from '~/lib/recipe_format';
import { type Recipe } from '~/lib/recipe_types';
import { useTranslate } from '~/lib/translate';
import { useCookingNavigation } from '~/lib/use_cooking_navigation';

interface CookingModeProps {
	recipe: Recipe;
	currentStepIndex: number;
	activeTimers: ActiveTimers;
	isCovered: boolean;
	onPreviousStep: () => void;
	onNextStep: () => void;
	onGoToStep: (index: number) => void;
	onExit: () => void;
	onFinish: () => void;
	onStartTimer: (id: string, duration: number) => void;
	onStopTimer: (id: string) => void;
	onResetTimer: (id: string) => void;
	onShare: () => void;
}

/**
 * A modal dialog would also take the back button of Android away from the home page, which shows two demos in frames.
 */
function coverPage() {
	const covered = document.querySelectorAll('header, footer, nav');

	function setInert(isInert: boolean) {
		for (const element of covered) {
			element.toggleAttribute('inert', isInert);
		}
	}

	setInert(true);

	return () => setInert(false);
}

interface CookingSheetProps {
	isCurrent: boolean;
	title: string | null;
	children: ReactNode;
}

function CookingSheet({ isCurrent, title, children }: CookingSheetProps) {
	return (
		<div inert={!isCurrent} className="w-full shrink-0 overflow-y-auto">
			<div className="flex min-h-full items-center justify-center px-6 py-8 sm:px-8">
				<div className="w-full max-w-3xl">
					{title && <h2 className="mb-6 text-3xl sm:text-4xl lg:text-5xl">{title}</h2>}
					{children}
				</div>
			</div>
		</div>
	);
}

export function CookingMode({
	recipe,
	currentStepIndex,
	activeTimers,
	isCovered,
	onPreviousStep,
	onNextStep,
	onGoToStep,
	onExit,
	onFinish,
	onStartTimer,
	onStopTimer,
	onResetTimer,
	onShare,
}: CookingModeProps) {
	const t = useTranslate();
	const { locale } = usePage().props;
	const totalSteps = recipe.steps.length;
	const isOnIngredients = currentStepIndex === -1;
	const currentStep = isOnIngredients ? null : recipe.steps[currentStepIndex];
	const ingredients = ingredientsByRef(recipe.ingredients);
	const isLastStep = currentStepIndex >= totalSteps - 1;

	const { onSwipeEnd } = useCookingNavigation({
		onPrevious: onPreviousStep,
		onNext: onNextStep,
		onExit,
		canGoPrevious: !isOnIngredients,
		canGoNext: !isLastStep,
		isPaused: isCovered,
	});

	const otherRunningTimers = recipe.steps
		.map((step, index) => ({ step, index, timer: activeTimers[step.ref] }))
		.filter(({ timer, index }) => timer?.isRunning && index !== currentStepIndex);

	const endedTimers = recipe.steps
		.map((step, index) => ({
			name: step.title ?? t('cooking.step', { number: index + 1 }),
			timer: activeTimers[step.ref],
		}))
		.filter(({ timer }) => timer?.remaining === 0);

	return (
		<main
			ref={coverPage}
			className="fixed inset-0 z-50 flex flex-col overflow-x-clip bg-background pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
		>
			<h1 className="sr-only">{recipe.title}</h1>
			<p role="alert" className="sr-only">
				{endedTimers.map(({ name }) => t('cooking.timer_done', { name })).join(', ')}
			</p>
			<div className="flex h-14 items-center justify-between gap-4 px-2 sm:px-4">
				<Button variant="ghost" onClick={onExit}>
					<XIcon data-icon="inline-start" /> {t('cooking.leave')}
				</Button>
				<span className="text-sm font-medium text-muted-foreground tabular-nums">
					{isOnIngredients
						? t('common.ingredients')
						: t('cooking.step_of', { number: currentStepIndex + 1, total: totalSteps })}
				</span>
				<div className="flex w-16 justify-end">
					<Button variant="ghost" size="icon-lg" onClick={onShare} aria-label={t('cooking.share')}>
						<QrCodeIcon />
					</Button>
				</div>
			</div>

			<div className="h-1 bg-secondary" aria-hidden>
				<div
					className="h-full bg-primary transition-[width] duration-300"
					style={{ width: `${((currentStepIndex + 1) / totalSteps) * 100}%` }}
				/>
			</div>

			<output className="sr-only">
				{[
					currentStep
						? t('cooking.step_out_of', { number: currentStepIndex + 1, total: totalSteps })
						: t('common.ingredients'),
					currentStep?.title,
					currentStep && resolveStep(currentStep, ingredients, locale),
				]
					.filter(Boolean)
					.join('. ')}
			</output>

			<div
				style={{ translate: `${(currentStepIndex + 1) * -100}%` }}
				className="min-h-0 flex-1 transition-[translate] duration-300 ease-settle motion-reduce:transition-none"
			>
				<m.div
					drag="x"
					dragDirectionLock
					dragSnapToOrigin
					dragConstraints={{ left: isLastStep ? 0 : undefined, right: isOnIngredients ? 0 : undefined }}
					dragElastic={0.2}
					onDragEnd={(_, pan) => onSwipeEnd(pan)}
					className="flex h-full"
				>
					<CookingSheet isCurrent={isOnIngredients} title={t('common.ingredients')}>
						<ul className="divide-y divide-ruling text-xl sm:text-2xl lg:text-3xl">
							{recipe.ingredients.map((ingredient) => (
								<li key={ingredient.ref} className="py-3 sm:py-4">
									{formatIngredient(ingredient, locale)}
								</li>
							))}
						</ul>
					</CookingSheet>
					{recipe.steps.map((step, index) => (
						<CookingSheet key={step.ref} isCurrent={index === currentStepIndex} title={step.title}>
							<p className="text-2xl leading-snug text-pretty sm:text-3xl sm:leading-snug lg:text-4xl lg:leading-snug">
								{resolveStep(step, ingredients, locale)}
							</p>
						</CookingSheet>
					))}
				</m.div>
			</div>

			{currentStep?.timerSeconds && (
				<RecipeTimer
					id={currentStep.ref}
					duration={currentStep.timerSeconds}
					timer={activeTimers[currentStep.ref]}
					onStart={onStartTimer}
					onStop={onStopTimer}
					onReset={onResetTimer}
				/>
			)}

			{otherRunningTimers.length > 0 && (
				<div className="flex flex-wrap items-center justify-center gap-2 border-t bg-secondary px-4 py-2">
					{otherRunningTimers.map(({ step, index, timer }) => (
						<button
							key={step.ref}
							type="button"
							onClick={() => onGoToStep(index)}
							className="flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-sm text-primary transition-colors hover:bg-background"
						>
							<TimerIcon className="size-3.5" />
							<span className="font-medium">{step.title ?? t('cooking.step', { number: index + 1 })}</span>
							<span className="font-semibold tabular-nums">{formatTimer(timer.remaining)}</span>
						</button>
					))}
				</div>
			)}

			<div className="flex items-center justify-between gap-3 border-t p-4">
				<Button
					variant="outline"
					size="lg"
					className="h-14 flex-1 text-base sm:min-w-44 sm:flex-none"
					onClick={onPreviousStep}
					disabled={isOnIngredients}
				>
					<ArrowLeftIcon data-icon="inline-start" /> {t('cooking.previous')}
				</Button>
				<Button
					size="lg"
					className="h-14 flex-[2] text-base sm:min-w-44 sm:flex-none"
					onClick={isLastStep ? onFinish : onNextStep}
				>
					{isLastStep ? (
						<>
							{t('cooking.finish')} <CheckIcon data-icon="inline-end" />
						</>
					) : (
						<>
							{t('cooking.next')} <ArrowRightIcon data-icon="inline-end" />
						</>
					)}
				</Button>
			</div>
		</main>
	);
}
