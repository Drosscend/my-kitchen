import { Form } from '@adonisjs/inertia/react';
import { Head } from '@inertiajs/react';
import { CookingPotIcon } from 'lucide-react';
import { useState } from 'react';
import { FormField } from '~/components/form_field';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { useTranslate } from '~/lib/translate';

export default function JoinCookingSession() {
	const t = useTranslate();
	const [code, setCode] = useState('');

	return (
		<>
			<Head title={t('cooking.join.title')} />
			<main className="flex flex-1 flex-col items-center justify-center gap-6 p-4">
				<div className="flex items-center gap-2">
					<CookingPotIcon className="size-8" />
					<h1 className="text-2xl">{t('cooking.join.title')}</h1>
				</div>

				<Form route="cooking.join.store" className="flex flex-col items-center gap-4">
					{({ errors, processing }) => (
						<>
							<FormField
								label={t('cooking.join.code')}
								error={errors.code}
								className="w-48 text-center *:data-[slot=field-label]:sr-only"
							>
								<Input
									type="text"
									name="code"
									inputMode="numeric"
									pattern="[0-9]*"
									maxLength={6}
									value={code}
									onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
									placeholder="000000"
									className="h-auto rounded-lg p-3 text-center text-3xl font-bold tracking-[0.3em] tabular-nums md:text-3xl"
								/>
							</FormField>
							<Button type="submit" size="lg" disabled={code.length !== 6 || processing}>
								{t('cooking.join.submit')}
							</Button>
						</>
					)}
				</Form>
			</main>
		</>
	);
}
