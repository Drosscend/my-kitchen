import { useRouter } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { client } from '~/client';
import { CookingMode } from '~/components/cooking_mode';
import { ShareSessionDialog } from '~/components/share_session_dialog';
import { type CookingSessionPayload } from '~/lib/cooking_types';
import { useTranslate } from '~/lib/translate';
import { useCookingSession } from '~/lib/use_cooking_session';
import { type InertiaProps } from '~/types';

type PageProps = InertiaProps<{ session: CookingSessionPayload }>;

export default function CookingSession({ session: initial, user }: PageProps) {
	const t = useTranslate();
	const router = useRouter();
	const session = useCookingSession(initial);
	const [showQr, setShowQr] = useState(() => new URLSearchParams(window.location.search).has('share'));
	const shareUrl = client.urlFor('cooking.show', { code: initial.code }, { prefixUrl: window.location.origin });

	function exit() {
		router.visit(
			user ? { route: 'households.section', routeParams: { section: 'recipes' } } : { route: 'cooking.join' },
		);
	}

	async function finish() {
		await session.close();
		exit();
	}

	return (
		<>
			<Head title={session.recipe.title} />
			{session.closed || session.expired ? (
				<main className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center">
					<p className="text-lg">{session.expired ? t('cooking.expired') : t('cooking.closed')}</p>
				</main>
			) : (
				<CookingMode
					recipe={session.recipe}
					currentStepIndex={session.currentStepIndex}
					activeTimers={session.activeTimers}
					isCovered={showQr}
					onPreviousStep={session.previousStep}
					onNextStep={session.nextStep}
					onGoToStep={session.goToStep}
					onExit={exit}
					onFinish={finish}
					onStartTimer={session.startTimer}
					onStopTimer={session.stopTimer}
					onResetTimer={session.resetTimer}
					onShare={() => setShowQr(true)}
				/>
			)}

			<ShareSessionDialog code={initial.code} url={shareUrl} open={showQr} onOpenChange={setShowQr} />
		</>
	);
}
