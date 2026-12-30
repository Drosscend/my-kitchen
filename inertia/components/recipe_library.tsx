import { Link } from '@adonisjs/inertia/react';
import { usePage } from '@inertiajs/react';
import {
	BookOpenIcon,
	CarrotIcon,
	CheckIcon,
	PlusIcon,
	SearchIcon,
	SearchXIcon,
	ShoppingBasketIcon,
	TimerIcon,
	UsersIcon,
} from 'lucide-react';
import { CatalogSelect } from '~/components/catalog_select';
import { Button } from '~/components/ui/button';
import { Empty, EmptyContent, EmptyHeader, EmptyMedia, EmptyTitle } from '~/components/ui/empty';
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group';
import { Toggle } from '~/components/ui/toggle';
import { UnitConverter } from '~/components/unit_converter';
import { formatDuration, formatSince } from '~/lib/recipe_format';
import { type RecipeSummary } from '~/lib/recipe_types';
import { type Swatch } from '~/lib/swatch';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';
import { type RecipeSort, useRecipeFilter } from '~/lib/use_recipe_filter';

const SORTS: RecipeSort[] = ['createdAt', 'updatedAt', 'title', 'duration', 'missing'];

const MAGNETS: Swatch[] = ['tomato', 'sage', 'cornflower', 'mustard', 'cinnamon'];

function magnetFor(id: string) {
	let sum = 0;

	for (const character of id) {
		sum += character.charCodeAt(0);
	}

	return MAGNETS[sum % MAGNETS.length];
}

function RecipeCard({ recipe, magnet }: { recipe: RecipeSummary; magnet: Swatch }) {
	const household = useHousehold();
	const t = useTranslate();
	const { locale } = usePage().props;

	return (
		<li
			data-swatch={magnet}
			className="relative flex flex-col rounded-[4px_4px_12px_4px] bg-card shadow-[0_1px_0_rgb(41_35_30/0.07),0_12px_20px_-14px_rgb(74_55_40/0.6)] transition-transform hover:-translate-y-0.5"
		>
			<span aria-hidden className="absolute -top-2.25 left-1/2 size-5 -translate-x-1/2 magnet" />
			<div className="flex flex-col gap-1.5 px-4 pt-5 pb-3">
				<Link
					route="recipes.show"
					routeParams={{ household: household.id, id: recipe.id }}
					className="text-xl leading-tight font-extrabold tracking-tight text-balance font-stretch-80% after:absolute after:inset-0 after:rounded-[inherit]"
				>
					{recipe.title}
				</Link>
				{recipe.isPlanned && (
					<p className="flex items-center gap-1.5 text-sm font-semibold text-sage-foreground">
						<CheckIcon aria-hidden className="size-4" />
						{t('recipes.planned')}
					</p>
				)}
				{recipe.description && <p className="line-clamp-2 text-sm text-muted-foreground">{recipe.description}</p>}
			</div>
			<div className="mt-auto flex flex-col border-t-2 border-tomato/50 ruled px-4 pb-1 text-sm leading-7">
				<p className="flex flex-wrap gap-x-4 tabular-nums">
					{recipe.timerSeconds > 0 && (
						<span className="flex items-center gap-1.5">
							<TimerIcon aria-hidden className="size-4 text-primary" />
							{formatDuration(recipe.timerSeconds)}
						</span>
					)}
					<span className="flex items-center gap-1.5">
						<UsersIcon aria-hidden className="size-4 text-primary" />
						{t('recipes.serving_count', { count: recipe.baseServings })}
					</span>
					{recipe.ingredientNames.length > 0 && (
						<span className="flex items-center gap-1.5">
							<CarrotIcon aria-hidden className="size-4 text-primary" />
							{t('inventory.count', { count: recipe.ingredientNames.length })}
						</span>
					)}
				</p>
				{recipe.ingredientNames.length > 0 && (
					<p
						data-ready={recipe.missingCount === 0 ? '' : undefined}
						className="flex items-center gap-1.5 font-semibold text-muted-foreground data-ready:text-sage-foreground"
					>
						{recipe.missingCount === 0 ? (
							<CheckIcon aria-hidden className="size-4" />
						) : (
							<ShoppingBasketIcon aria-hidden className="size-4" />
						)}
						{t('recipes.missing_count', { count: recipe.missingCount })}
					</p>
				)}
				<p className="text-muted-foreground">{t('recipes.added', { since: formatSince(recipe.createdAt, locale) })}</p>
			</div>
		</li>
	);
}

export function RecipeLibrary({ recipes }: { recipes: RecipeSummary[] }) {
	const t = useTranslate();
	const household = useHousehold();

	const { search, setSearch, sort, setSort, isReadyOnly, setReadyOnly, readyCount, filtered } =
		useRecipeFilter(recipes);

	if (recipes.length === 0) {
		return (
			<Empty className="rounded-xl border bg-card">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<BookOpenIcon />
					</EmptyMedia>
					<EmptyTitle>{t('recipes.empty')}</EmptyTitle>
				</EmptyHeader>
				<EmptyContent>
					<Button render={<Link route="recipes.create" routeParams={{ household: household.id }} />}>
						<PlusIcon data-icon="inline-start" />
						{t('recipes.create')}
					</Button>
				</EmptyContent>
			</Empty>
		);
	}

	return (
		<div className="flex flex-col gap-6">
			<div className="flex gap-2 sm:grid sm:grid-cols-[minmax(0,1fr)_13rem] lg:max-w-2xl">
				<InputGroup className="flex-1 bg-card">
					<InputGroupAddon align="inline-start">
						<SearchIcon />
					</InputGroupAddon>
					<InputGroupInput
						type="search"
						aria-label={t('recipes.search')}
						placeholder={t('recipes.search_placeholder')}
						value={search}
						onChange={(event) => setSearch(event.target.value)}
					/>
				</InputGroup>
				<CatalogSelect
					options={SORTS.map((value) => ({ value, label: t(`recipes.sort.${value}`) }))}
					value={sort}
					ariaLabel={t('common.sort')}
					triggerClassName="w-44 shrink-0 bg-card sm:w-full"
					onValueChange={setSort}
				/>
			</div>
			<div className="-mt-2 flex flex-wrap items-center justify-between gap-2 lg:max-w-2xl">
				<Toggle
					variant="outline"
					pressed={isReadyOnly}
					onPressedChange={setReadyOnly}
					className="rounded-full bg-card px-4 font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
				>
					{t('recipes.ready')}
					<span className="font-normal tabular-nums">{readyCount}</span>
				</Toggle>
				<UnitConverter />
			</div>

			{filtered.length === 0 ? (
				<Empty className="rounded-xl border bg-card">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<SearchXIcon />
						</EmptyMedia>
						<EmptyTitle>{t('recipes.no_match')}</EmptyTitle>
					</EmptyHeader>
				</Empty>
			) : (
				<ul className="grid grid-cols-1 gap-x-5 gap-y-7 pt-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
					{filtered.map((recipe) => (
						<RecipeCard key={recipe.id} recipe={recipe} magnet={magnetFor(recipe.id)} />
					))}
				</ul>
			)}
		</div>
	);
}
