import { Form } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import { CookingPotIcon, RefrigeratorIcon } from 'lucide-react';
import { useState } from 'react';
import { formatAmount } from '#core/text';
import { CopyButton } from '~/components/copy_button';
import { useDeparture } from '~/components/flights';
import { LinkRecipeDialog } from '~/components/link_recipe_dialog';
import { NotesRenderer } from '~/components/notes_renderer';
import { PlanRecipeButton } from '~/components/plan_recipe_button';
import { RecipeCostDialog } from '~/components/recipe_cost_dialog';
import { RecipeStepDisplay } from '~/components/recipe_step';
import { ShareButton } from '~/components/share_button';
import { ShoppingSlip } from '~/components/shopping_slip';
import { Stamp } from '~/components/stamp';
import { TakeOutDialog } from '~/components/take_out_dialog';
import { Button } from '~/components/ui/button';
import { type Catalog } from '~/lib/catalog';
import { staggerDelay } from '~/lib/motion';
import { type RecipeCost } from '~/lib/prices';
import { formatRecipeText, ingredientsByRef } from '~/lib/recipe_format';
import { type Recipe } from '~/lib/recipe_types';
import { type PantryProduct, type RecipePantryIngredient } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { useInventorySettings } from '~/lib/use_inventory_settings';
import { usePushSubscription } from '~/lib/use_push_subscription';

function stampOf(isInStock: boolean, isListed: boolean) {
	if (isInStock) {
		return { tone: 'ok', label: 'recipes.in_stock' } as const;
	}

	return isListed
		? ({ tone: 'soon', label: 'recipes.to_buy' } as const)
		: ({ tone: 'expired', label: 'recipes.missing' } as const);
}

interface RecipeIngredientProps {
	ingredient: RecipePantryIngredient;
	departureDelay: number;
}

function RecipeIngredient({ ingredient, departureDelay }: RecipeIngredientProps) {
	const { name, amount, unit, isInStock, isListed } = ingredient;
	const t = useTranslate();
	const { locale } = usePage().props;
	const row = useDeparture(isListed, { to: 'shopping', content: <ShoppingSlip name={name} />, delay: departureDelay });

	return (
		<li ref={row} className="flex items-center gap-3 py-2.5">
			<span className="min-w-0 flex-1">{name}</span>
			{isInStock !== null && (
				<Stamp tone={stampOf(isInStock, isListed).tone}>{t(stampOf(isInStock, isListed).label)}</Stamp>
			)}
			{amount !== null && (
				<span className="shrink-0 text-muted-foreground tabular-nums">
					{formatAmount(amount, locale)} {unit}
				</span>
			)}
		</li>
	);
}

interface RecipeDetailProps {
	recipe: Recipe;
	isPlanned: boolean;
	pantryIngredients: RecipePantryIngredient[];
	products: PantryProduct[];
	cost: RecipeCost | null;
	catalog: Catalog;
}

export function RecipeDetail({ recipe, isPlanned, pantryIngredients, products, cost, catalog }: RecipeDetailProps) {
	const t = useTranslate();
	const { locale } = usePage().props;
	const household = useHousehold();
	const settings = useInventorySettings();
	const [completedSteps, setCompleted] = useState<string[]>([]);
	const [isTakingOut, setTakingOut] = useState(false);
	const push = usePushSubscription();
	const ingredients = ingredientsByRef(recipe.ingredients);
	const listed = pantryIngredients.filter(({ isListed }) => isListed);

	function toggleStep(ref: string) {
		setCompleted((current) => (current.includes(ref) ? current.filter((item) => item !== ref) : [...current, ref]));
	}

	return (
		<>
			<header className="mb-8 flex flex-col gap-5 sm:mb-10 lg:flex-row lg:items-end lg:justify-between">
				<div className="max-w-3xl">
					<h1 className="text-4xl leading-none sm:text-5xl">{recipe.title}</h1>
					{recipe.description && <p className="mt-3 text-lg text-pretty text-muted-foreground">{recipe.description}</p>}
					{cost && <RecipeCostDialog cost={cost} />}
				</div>
				<div className="flex flex-wrap gap-2">
					{recipe.steps.length > 0 && (
						<Form
							route="cooking.start"
							routeParams={{ household: household.id, id: recipe.id }}
							className="grow basis-full sm:grow-0 sm:basis-auto"
						>
							{({ processing }) => (
								<>
									{push.endpoint && <input type="hidden" name="device" value={push.endpoint} />}
									<Button type="submit" size="lg" disabled={processing} className="w-full">
										<CookingPotIcon data-icon="inline-start" />
										{t('recipes.cook')}
									</Button>
								</>
							)}
						</Form>
					)}
					<CopyButton
						text={() => formatRecipeText(recipe, t, locale)}
						label={t('recipes.copy')}
						size="lg"
						className="grow basis-5/12 max-sm:order-1 sm:grow-0 sm:basis-auto"
					/>
					<ShareButton
						data={{ title: recipe.title, text: formatRecipeText(recipe, t, locale) }}
						size="lg"
						className="grow basis-5/12 sm:grow-0 sm:basis-auto"
					/>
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
									{pantryIngredients.map((ingredient) => (
										<RecipeIngredient
											key={ingredient.ref}
											ingredient={ingredient}
											departureDelay={staggerDelay(listed.indexOf(ingredient), listed.length)}
										/>
									))}
								</ul>
								<PlanRecipeButton recipeId={recipe.id} isPlanned={isPlanned} />
								<LinkRecipeDialog recipeId={recipe.id} ingredients={pantryIngredients} products={products} />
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

					{recipe.ingredients.length > 0 && (
						<Button variant="link" className="self-start" onClick={() => setTakingOut(true)}>
							<RefrigeratorIcon data-icon="inline-start" />
							{t('recipes.take_out.action')}
						</Button>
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
			<TakeOutDialog
				baseServings={recipe.baseServings}
				ingredients={pantryIngredients}
				catalog={catalog}
				tracksExpiry={settings.tracksExpiry}
				target={{ route: 'recipes.take_out', routeParams: { household: household.id, id: recipe.id } }}
				open={isTakingOut}
				onOpenChange={setTakingOut}
				onDone={() => setTakingOut(false)}
			/>
		</>
	);
}
