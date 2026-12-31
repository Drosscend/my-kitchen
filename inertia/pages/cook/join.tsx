import { Head } from '@inertiajs/react';
import { CookingPotIcon } from 'lucide-react';
import { JoinSessionForm } from '~/components/join_session_form';
import { useTranslate } from '~/lib/translate';

export default function JoinCookingSession() {
	const t = useTranslate();

	return (
		<>
			<Head title={t('cooking.join.title')} />
			<main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-6 p-4">
				<div className="flex items-center gap-2">
					<CookingPotIcon className="size-8" />
					<h1 className="text-2xl">{t('cooking.join.title')}</h1>
				</div>
				<JoinSessionForm />
			</main>
		</>
	);
}
