import { useRouter } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { CookingMode } from '~/components/cooking_mode';
import { type Recipe } from '~/lib/recipe_types';
import { useTranslate } from '~/lib/translate';
import { useCookingDemo } from '~/lib/use_cooking_demo';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{ recipe: Recipe }>;

export default function CookingDemo({ recipe }: PageProps) {
	const t = useTranslate();
	const router = useRouter();

	const demo = useCookingDemo(recipe.steps.length, 1, (code, sharer) =>
		router.visit({
			route: 'cooking.show',
			routeParams: { code },
			qs: sharer ? { share: 1 } : {},
		}),
	);

	return (
		<>
			<Head title={t('cooking.demo_title')} />
			<CookingMode
				recipe={recipe}
				currentStepIndex={demo.currentStepIndex}
				activeTimers={demo.activeTimers}
				isCovered={false}
				onPreviousStep={demo.previousStep}
				onNextStep={demo.nextStep}
				onGoToStep={demo.goToStep}
				onExit={demo.restart}
				onFinish={demo.restart}
				onStartTimer={demo.startTimer}
				onStopTimer={demo.stopTimer}
				onResetTimer={demo.resetTimer}
				onShare={demo.share}
			/>
		</>
	);
}
