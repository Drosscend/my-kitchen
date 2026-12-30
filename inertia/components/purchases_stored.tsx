import { Link } from '@adonisjs/inertia/react';
import { CheckIcon, RefrigeratorIcon } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

export function PurchasesStored({ count }: { count: number }) {
	const t = useTranslate();
	const household = useHousehold();

	return (
		<output className="mb-8 flex flex-col items-center gap-4 rounded-xl border bg-card px-5 py-10 text-center">
			<span aria-hidden className="grid size-16 place-items-center rounded-full bg-sage-foreground text-white">
				<CheckIcon className="size-8" />
			</span>
			<span className="text-3xl leading-tight font-extrabold tracking-tight font-stretch-80%">
				{t('shopping.stored', { count })}
			</span>
			<Button
				size="lg"
				className="h-12 px-6 text-base"
				render={<Link route="inventory.index" routeParams={{ household: household.id }} />}
			>
				<RefrigeratorIcon data-icon="inline-start" />
				{t('shopping.see_pantry')}
			</Button>
		</output>
	);
}
