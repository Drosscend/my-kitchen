import { useRouter } from '@adonisjs/inertia/react';
import { CheckIcon, ShoppingBasketIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '~/components/ui/button';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

export function PlanRecipeButton({ recipeId, isPlanned }: { recipeId: string; isPlanned: boolean }) {
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();
	const [processing, setProcessing] = useState(false);

	function plan() {
		router.visit(
			{ route: 'recipes.plan.update', routeParams: { household: household.id, id: recipeId } },
			{
				method: 'put',
				data: { isPlanned: !isPlanned },
				preserveScroll: true,
				preserveState: true,
				onStart: () => setProcessing(true),
				onFinish: () => setProcessing(false),
			},
		);
	}

	return isPlanned ? (
		<div className="mt-2 mb-3 flex min-h-10 flex-wrap items-center justify-between gap-x-3 rounded-lg bg-note-ok px-3 text-sage-foreground">
			<span className="flex items-center gap-2 font-semibold">
				<CheckIcon aria-hidden className="size-4" />
				{t('recipes.planned')}
			</span>
			<Button variant="link" className="px-0 text-sage-foreground underline" disabled={processing} onClick={plan}>
				{t('common.remove')}
			</Button>
		</div>
	) : (
		<Button variant="outline" size="lg" className="mt-2 mb-3 w-full bg-card" disabled={processing} onClick={plan}>
			<ShoppingBasketIcon data-icon="inline-start" />
			{t('inventory.add_to_shopping')}
		</Button>
	);
}
