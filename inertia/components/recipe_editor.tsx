import { Link, useRouter } from '@adonisjs/inertia/react';
import { router as inertiaRouter } from '@inertiajs/react';
import { ArrowLeftIcon, CheckIcon, PlusIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { EditorGuide } from '~/components/editor_guide';
import { IngredientEditor } from '~/components/ingredient_editor';
import { NotesEditor } from '~/components/notes_editor';
import { RichText } from '~/components/rich_text';
import { RecipeIngredientsContext, StepEditor } from '~/components/step_editor';
import { Button } from '~/components/ui/button';
import { draftFrom, forgetIngredient, move, newStep, toPayload, type RecipeDraft } from '~/lib/recipe_document';
import { type Recipe, type RecipeIngredient, type RecipeStep } from '~/lib/recipe_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

/**
 * Inertia announces the back button to nobody, hence its own listener.
 */
function useLeaveGuard(isDirty: boolean) {
	const t = useTranslate();
	const question = t('recipe_editor.leave');

	useEffect(() => {
		if (!isDirty) {
			return;
		}

		const canLeave = () => window.confirm(question);
		const warnOnUnload = (event: BeforeUnloadEvent) => event.preventDefault();
		window.addEventListener('beforeunload', warnOnUnload);

		const removeVisitGuard = inertiaRouter.on('before', (event) => {
			if (event.detail.visit.method === 'get' && !canLeave()) {
				event.preventDefault();
			}
		});

		const guardTraversal = (event: NavigateEvent) => {
			if (event.navigationType === 'traverse' && event.cancelable && !canLeave()) {
				event.preventDefault();
			}
		};

		window.navigation?.addEventListener('navigate', guardTraversal);

		return () => {
			window.removeEventListener('beforeunload', warnOnUnload);
			removeVisitGuard();
			window.navigation?.removeEventListener('navigate', guardTraversal);
		};
	}, [isDirty, question]);
}

export function RecipeEditor({ recipe }: { recipe?: Recipe }) {
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();
	const [draft, setDraft] = useState(() => draftFrom(recipe));
	const [saved] = useState(() => JSON.stringify(toPayload(draftFrom(recipe))));
	const [revision, setRevision] = useState(0);
	const [addedStep, setAddedStep] = useState<string | null>(null);
	const [titleMissing, setTitleMissing] = useState(false);
	const [processing, setProcessing] = useState(false);
	const [refusals, setRefusals] = useState<Record<string, string>>({});
	const payload = toPayload(draft);
	const isDirty = JSON.stringify(payload) !== saved;
	const isEmpty = payload.ingredients.length === 0 && payload.steps.length === 0;

	useLeaveGuard(isDirty && !processing);

	function change(changes: Partial<RecipeDraft>) {
		setDraft((current) => ({ ...current, ...changes }));
	}

	function updateIngredient(ref: string, changes: Partial<RecipeIngredient>) {
		setDraft((current) => ({
			...current,
			ingredients: current.ingredients.map((ingredient) =>
				ingredient.ref === ref ? { ...ingredient, ...changes } : ingredient,
			),
		}));
	}

	function moveIngredient(ref: string, offset: number) {
		setDraft((current) => ({
			...current,
			ingredients: move(
				current.ingredients,
				current.ingredients.findIndex((ingredient) => ingredient.ref === ref),
				offset,
			),
		}));
	}

	function removeIngredient(removed: RecipeIngredient) {
		setDraft((current) => ({
			...current,
			ingredients: current.ingredients.filter((ingredient) => ingredient.ref !== removed.ref),
			steps: forgetIngredient(current.steps, removed),
		}));
		setAddedStep(null);
		setRevision((current) => current + 1);
	}

	function updateStep(ref: string, changes: Partial<RecipeStep>) {
		setDraft((current) => ({
			...current,
			steps: current.steps.map((step) => (step.ref === ref ? { ...step, ...changes } : step)),
		}));
	}

	function addStep() {
		const step = newStep();
		setAddedStep(step.ref);
		setDraft((current) => ({ ...current, steps: [...current.steps, step] }));
	}

	function save() {
		if (!payload.title) {
			setTitleMissing(true);
			document.getElementById('recipe-title')?.focus();

			return;
		}

		router.visit(
			recipe
				? { route: 'recipes.update', routeParams: { household: household.id, id: recipe.id } }
				: { route: 'recipes.store', routeParams: { household: household.id } },
			{
				data: { recipe: payload },
				preserveState: true,
				onStart: () => {
					setProcessing(true);
					setRefusals({});
				},
				onError: (errors) =>
					setRefusals(
						Object.fromEntries(Object.entries(errors).map(([field, message]) => [refusedPart(field), message])),
					),
				onFinish: () => setProcessing(false),
			},
		);
	}

	/**
	 * Blank steps are not sent, so a step is found back by its ref.
	 */
	function refusedPart(field: string) {
		const [, section, index] = field.split('.');

		if (section === 'steps') {
			const ref = payload.steps[Number(index)]?.ref;

			return t('cooking.step', { number: draft.steps.findIndex((step) => step.ref === ref) + 1 });
		}

		if (section === 'ingredients') {
			return draft.ingredients[Number(index)]?.name || t('recipe_editor.parts.ingredient');
		}

		return t(`recipe_editor.parts.${section}`);
	}

	const backLink = recipe ? (
		<Link route="recipes.show" routeParams={{ household: household.id, id: recipe.id }} />
	) : (
		<Link route="recipes.index" routeParams={{ household: household.id }} />
	);

	const actions = (
		<>
			<Button variant="outline" size="lg" render={backLink}>
				{t('common.cancel')}
			</Button>
			<Button size="lg" className="flex-1" disabled={isEmpty || processing} onClick={save}>
				<CheckIcon data-icon="inline-start" />
				{t('common.save')}
			</Button>
		</>
	);

	return (
		<RecipeIngredientsContext value={draft.ingredients}>
			<div className="max-md:pb-16">
				<div className="-mt-2 mb-4 sm:mb-6">
					<Button variant="ghost" className="-ml-2.5 text-muted-foreground" render={backLink}>
						<ArrowLeftIcon data-icon="inline-start" />
						{recipe ? recipe.title : t('recipes.title')}
					</Button>
				</div>

				<header className="mb-8 flex flex-col gap-5 sm:mb-10 lg:flex-row lg:items-end lg:justify-between">
					<div className="flex w-full max-w-3xl flex-col gap-1">
						<input
							id="recipe-title"
							aria-label={t('recipe_editor.title')}
							aria-invalid={titleMissing}
							aria-describedby={titleMissing ? 'recipe-title-error' : undefined}
							placeholder={t('recipe_editor.title')}
							maxLength={200}
							autoFocus={!recipe}
							value={draft.title}
							onChange={(event) => {
								setTitleMissing(false);
								change({ title: event.target.value });
							}}
							className="w-full border-b-2 border-dashed border-input bg-transparent pb-1 text-4xl leading-tight font-extrabold tracking-tight font-stretch-80% outline-none placeholder:text-muted-foreground/70 focus:border-solid focus:border-primary aria-invalid:border-destructive sm:text-5xl"
						/>
						{titleMissing && (
							<p id="recipe-title-error" role="alert" className="text-sm text-destructive">
								{t('recipe_editor.title_missing')}
							</p>
						)}
						<input
							aria-label={t('recipe_editor.description')}
							placeholder={t('recipe_editor.description')}
							maxLength={20_000}
							value={draft.description}
							onChange={(event) => change({ description: event.target.value })}
							className="mt-2 w-full border-b border-dashed border-input bg-transparent pb-1 text-lg text-muted-foreground outline-none placeholder:text-muted-foreground/70 focus:border-solid focus:border-primary"
						/>
					</div>
					<div className="hidden shrink-0 gap-2 md:flex">{actions}</div>
				</header>

				{Object.keys(refusals).length > 0 && (
					<ul
						role="alert"
						className="mb-8 flex flex-col gap-1 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
					>
						{Object.entries(refusals).map(([part, message]) => (
							<li key={part} className="wrap-anywhere">
								<RichText id="recipe_editor.refused" values={{ part, message }} />
							</li>
						))}
					</ul>
				)}

				<EditorGuide open={!recipe} />

				<div className="grid grid-cols-1 gap-8 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-12">
					<aside className="lg:sticky lg:top-8 lg:self-start">
						<IngredientEditor
							ingredients={draft.ingredients}
							baseServings={draft.baseServings}
							onServingsChange={(baseServings) => change({ baseServings })}
							onAdd={(ingredient) =>
								setDraft((current) => ({
									...current,
									ingredients: [...current.ingredients, ingredient],
								}))
							}
							onUpdate={updateIngredient}
							onMove={moveIngredient}
							onRemove={removeIngredient}
						/>
					</aside>

					<div className="flex min-w-0 flex-col gap-10">
						<section>
							<h2 className="mb-5 text-xl">{t('recipes.steps')}</h2>
							<ol className="flex flex-col gap-4">
								{draft.steps.map((step, index) => (
									<StepEditor
										key={`${step.ref}-${revision}`}
										step={step}
										index={index}
										count={draft.steps.length}
										autoFocus={step.ref === addedStep}
										onChange={(changes) => updateStep(step.ref, changes)}
										onMove={(offset) =>
											setDraft((current) => ({
												...current,
												steps: move(current.steps, index, offset),
											}))
										}
										onRemove={() =>
											setDraft((current) => ({
												...current,
												steps: current.steps.filter((candidate) => candidate.ref !== step.ref),
											}))
										}
									/>
								))}
							</ol>
							<Button variant="outline" size="lg" className="mt-4 w-full border-dashed text-primary" onClick={addStep}>
								<PlusIcon data-icon="inline-start" />
								{t('recipe_editor.add_step')}
							</Button>
						</section>

						<NotesEditor notes={draft.notes} onChange={(notes) => change({ notes })} />
					</div>
				</div>

				<div className="fixed inset-x-0 bottom-[calc(4rem+1px+env(safe-area-inset-bottom))] z-30 flex gap-2 border-t bg-card px-4 py-3 md:hidden">
					{actions}
				</div>
			</div>
		</RecipeIngredientsContext>
	);
}
