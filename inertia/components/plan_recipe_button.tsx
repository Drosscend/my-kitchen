import { useRouter } from '@adonisjs/inertia/react';
import { ShoppingBasketIcon } from 'lucide-react';
import { useState } from 'react';
import { SlammedStamp } from '~/components/slammed_stamp';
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

	return (
		<div
			data-planned={isPlanned ? '' : undefined}
			className="mt-2 mb-3 flex min-h-10 flex-wrap items-center justify-between gap-x-3 rounded-lg data-planned:bg-note-ok data-planned:px-3"
		>
			<SlammedStamp isShown={isPlanned} tone="ok">
				{t('recipes.planned')}
			</SlammedStamp>
			{isPlanned ? (
				<Button variant="link" className="px-0 text-sage-foreground underline" disabled={processing} onClick={plan}>
					{t('common.remove')}
				</Button>
			) : (
				<Button variant="outline" size="lg" className="w-full bg-card" disabled={processing} onClick={plan}>
					<ShoppingBasketIcon data-icon="inline-start" />
					{t('inventory.add_to_shopping')}
				</Button>
			)}
		</div>
	);
}
