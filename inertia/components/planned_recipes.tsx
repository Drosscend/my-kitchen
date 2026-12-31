import { Link, useRouter } from '@adonisjs/inertia/react';
import { Trash2Icon } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { type PlannedRecipe } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

export function PlannedRecipes({ recipes }: { recipes: PlannedRecipe[] }) {
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();

	return (
		<section
			data-swatch="tomato"
			className="relative rounded-[4px_4px_14px_4px] bg-card px-4 pt-5 pb-2 shadow-[0_1px_0_rgb(41_35_30/0.07),0_12px_22px_-14px_rgb(74_55_40/0.55)] sm:px-5"
		>
			<span aria-hidden className="absolute -top-2.25 left-1/2 size-5 -translate-x-1/2 magnet" />
			<h2 className="mb-1 text-xl">{t('shopping.planned_recipes')}</h2>
			<ul className="divide-y divide-dashed">
				{recipes.map(({ id, title, toBuyCount }) => (
					<li key={id} className="flex min-h-15 items-center gap-2 py-2">
						<div className="min-w-0 flex-1">
							<Link
								route="recipes.show"
								routeParams={{ household: household.id, id }}
								className="block truncate text-[17px] leading-snug font-semibold"
							>
								{title}
							</Link>
							<span className="text-[15px] text-muted-foreground">
								{t('shopping.planned_to_buy', { count: toBuyCount })}
							</span>
						</div>
						<Button
							variant="ghost"
							size="icon"
							aria-label={t('shopping.unplan', { name: title })}
							className="-mr-2 size-11 shrink-0 text-muted-foreground"
							onClick={() =>
								router.visit(
									{ route: 'recipes.plan.update', routeParams: { household: household.id, id } },
									{ method: 'put', data: { isPlanned: false }, preserveScroll: true, preserveState: true },
								)
							}
						>
							<Trash2Icon />
						</Button>
					</li>
				))}
			</ul>
		</section>
	);
}
