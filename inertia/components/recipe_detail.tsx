import { Form } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { CookingPotIcon } from 'lucide-react';
import { useState } from 'react';
import { formatAmount } from '#core/text';
import { CopyButton } from '~/components/copy_button';
import { NotesRenderer } from '~/components/notes_renderer';
import { RecipeShoppingDialog } from '~/components/recipe_shopping_dialog';
import { RecipeStepDisplay } from '~/components/recipe_step';
import { Button } from '~/components/ui/button';
import { formatRecipeText, ingredientsByRef } from '~/lib/recipe_format';
import { type Recipe } from '~/lib/recipe_types';
import { type RecipeShoppingIngredient } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { usePushSubscription } from '~/lib/use_push_subscription';

interface RecipeDetailProps {
	recipe: Recipe;
	shopping: RecipeShoppingIngredient[];
}

export function RecipeDetail({ recipe, shopping }: RecipeDetailProps) {
	const t = useTranslate();
	const { locale } = usePage().props;
	const household = useHousehold();
	const [completedSteps, setCompleted] = useState<string[]>([]);
	const push = usePushSubscription();
	const ingredients = ingredientsByRef(recipe.ingredients);

	function toggleStep(ref: string) {
		setCompleted((current) => (current.includes(ref) ? current.filter((item) => item !== ref) : [...current, ref]));
	}

	return (
		<>
			<header className="mb-8 flex flex-col gap-5 sm:mb-10 lg:flex-row lg:items-end lg:justify-between">
				<div className="max-w-3xl">
					<h1 className="text-4xl leading-none sm:text-5xl">{recipe.title}</h1>
					{recipe.description && <p className="mt-3 text-lg text-pretty text-muted-foreground">{recipe.description}</p>}
				</div>
				<div className="flex flex-wrap gap-2">
					{recipe.steps.length > 0 && (
						<Form route="cooking.start" routeParams={{ household: household.id, id: recipe.id }}>
							{({ processing }) => (
								<>
									{push.endpoint && <input type="hidden" name="device" value={push.endpoint} />}
									<Button type="submit" size="lg" disabled={processing}>
										<CookingPotIcon data-icon="inline-start" />
										{t('recipes.cook')}
									</Button>
								</>
							)}
						</Form>
					)}
					<CopyButton text={() => formatRecipeText(recipe, t, locale)} label={t('recipes.copy')} size="lg" />
				</div>
			</header>

			<div className="grid grid-cols-1 gap-8 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-12">
				<aside className="lg:sticky lg:top-8 lg:self-start">
					<section className="mb-2.5 rounded-xl bg-card px-5 pt-5 pb-2 paper-stack">
						<div className="mb-4 flex items-center justify-between gap-4">
							<h2 className="text-xl">{t('common.ingredients')}</h2>
							<span className="text-muted-foreground tabular-nums">
								{t('recipes.serving_count', { count: recipe.baseServings })}
							</span>
						</div>
						{recipe.ingredients.length > 0 && (
							<>
								<ul className="divide-y divide-ruling">
									{recipe.ingredients.map((ingredient) => (
										<li key={ingredient.ref} className="flex items-baseline justify-between gap-4 py-2.5">
											<span>{ingredient.name}</span>
											{ingredient.amount !== null && (
												<span className="shrink-0 text-muted-foreground tabular-nums">
													{formatAmount(ingredient.amount, locale)} {ingredient.unit}
												</span>
											)}
										</li>
									))}
								</ul>
								<RecipeShoppingDialog recipeId={recipe.id} ingredients={shopping} />
							</>
						)}
					</section>
				</aside>

				<div className="flex min-w-0 flex-col gap-10">
					{recipe.steps.length > 0 && (
						<section>
							<h2 className="mb-5 text-xl">{t('recipes.steps')}</h2>
							<ol className="flex flex-col gap-6">
								{recipe.steps.map((step, index) => (
									<RecipeStepDisplay
										key={step.ref}
										step={step}
										index={index}
										isCompleted={completedSteps.includes(step.ref)}
										onToggle={toggleStep}
										ingredients={ingredients}
									/>
								))}
							</ol>
						</section>
					)}

					{recipe.notes && (
						<section className="rounded-xl bg-accent/60 p-5 sm:p-6">
							<h2 className="mb-3 text-xl">{t('common.notes')}</h2>
							<div className="leading-relaxed">
								<NotesRenderer notes={recipe.notes} />
							</div>
						</section>
					)}
				</div>
			</div>
		</>
	);
}
