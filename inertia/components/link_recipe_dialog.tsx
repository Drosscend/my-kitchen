import { useRouter } from '@adonisjs/inertia/react';
import {
	Autocomplete,
	AutocompleteContent,
	AutocompleteInput,
	AutocompleteItem,
	AutocompleteList,
} from '@ui-sdk/react/autocomplete';
import { LinkIcon, PencilIcon } from 'lucide-react';
import { useState } from 'react';
import { CategoryMark } from '~/components/category_mark';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { Button } from '~/components/ui/button';
import { Checkbox } from '~/components/ui/checkbox';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { Input } from '~/components/ui/input';
import { search } from '~/lib/search';
import { type PantryProduct, type RecipePantryIngredient } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

interface LinkRecipeDialogProps {
	recipeId: string;
	ingredients: RecipePantryIngredient[];
	products: PantryProduct[];
}

interface Link {
	ref: string;
	name: string;
	productId: string | null;
	isLinked: boolean;
}

interface LinkRowProps {
	link: Link;
	products: PantryProduct[];
	onChange: (changes: Partial<Link>) => void;
}

function LinkRow({ link, products, onChange }: LinkRowProps) {
	const t = useTranslate();
	const [query, setQuery] = useState<string | null>(null);
	const product = products.find(({ id }) => id === link.productId);

	return (
		<li className="flex min-h-15 items-center gap-2.5 py-1.5">
			<Checkbox
				aria-label={link.name}
				checked={link.isLinked}
				disabled={!product}
				onCheckedChange={(checked) => onChange({ isLinked: checked === true })}
				className="size-5.5 cursor-pointer bg-card"
			/>
			<div className="min-w-0 flex-1">
				<span className="block truncate text-muted-foreground">{link.name}</span>
				{query === null ? (
					<span className="flex items-center gap-1.5 text-base font-semibold">
						{product && <CategoryMark category={product.category} className="size-5" />}
						<span className="truncate">{product?.name ?? t('recipes.link.none')}</span>
					</span>
				) : (
					<Autocomplete
						filter={false}
						openOnFocus
						value={query}
						onValueChange={(text, { item }) => {
							if (item) {
								onChange({ productId: item.value, isLinked: true });
								setQuery(null);
							} else {
								setQuery(text);
							}
						}}
					>
						<AutocompleteInput
							ref={(input) => input?.focus()}
							render={<Input />}
							aria-label={t('recipes.link.choose', { name: link.name })}
							onKeyDown={(event) => event.key === 'Escape' && setQuery(null)}
						/>
						<AutocompleteContent
							sideOffset={6}
							className="max-h-64 w-(--anchor-width) overflow-y-auto rounded-lg bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10"
						>
							<AutocompleteList>
								{search(products, query, ({ name }) => [name])
									.slice(0, 20)
									.map(({ id, name, category }) => (
										<AutocompleteItem
											key={id}
											value={id}
											label={name}
											className="flex h-11 cursor-pointer items-center gap-2.5 rounded-md px-2 text-base outline-none data-highlighted:bg-accent"
										>
											<CategoryMark category={category} className="size-6" />
											<span className="truncate">{name}</span>
										</AutocompleteItem>
									))}
							</AutocompleteList>
						</AutocompleteContent>
					</Autocomplete>
				)}
			</div>
			<Button
				variant="ghost"
				size="icon"
				aria-label={t('recipes.link.choose', { name: link.name })}
				aria-expanded={query !== null}
				onClick={() => setQuery(query === null ? '' : null)}
				className="size-11 rounded-full text-muted-foreground"
			>
				<PencilIcon />
			</Button>
		</li>
	);
}

function LinkForm({ recipeId, ingredients, products, onDone }: LinkRecipeDialogProps & { onDone: () => void }) {
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();
	const [processing, setProcessing] = useState(false);

	const [links, setLinks] = useState<Link[]>(() =>
		ingredients.map(({ ref, name, product }) => ({
			ref,
			name,
			productId: product?.id ?? null,
			isLinked: product !== null,
		})),
	);

	return (
		<>
			<ul className="-my-2 min-w-0 divide-y divide-dashed">
				{links.map((link) => (
					<LinkRow
						key={link.ref}
						link={link}
						products={products}
						onChange={(changes) =>
							setLinks((current) => current.map((item) => (item.ref === link.ref ? { ...item, ...changes } : item)))
						}
					/>
				))}
			</ul>
			<Button
				size="lg"
				className="h-12 text-base"
				disabled={processing}
				onClick={() =>
					router.visit(
						{ route: 'recipes.links.update', routeParams: { household: household.id, id: recipeId } },
						{
							preserveScroll: true,
							preserveState: true,
							data: {
								links: links.map(({ ref, productId, isLinked }) => ({
									ref,
									ingredientId: isLinked ? productId : null,
								})),
							},
							onStart: () => setProcessing(true),
							onSuccess: (page) => page.flash.error || onDone(),
							onFinish: () => setProcessing(false),
						},
					)
				}
			>
				<LinkIcon data-icon="inline-start" />
				{t('recipes.link.confirm', { count: links.filter(({ isLinked }) => isLinked).length })}
			</Button>
		</>
	);
}

export function LinkRecipeDialog(props: LinkRecipeDialogProps) {
	const t = useTranslate();
	const [open, setOpen] = useState(false);

	return (
		<DialogSheet open={open} onOpenChange={setOpen}>
			<DialogTrigger
				render={
					<Button variant="ghost" size="lg" className="mb-3 w-full text-primary">
						<LinkIcon data-icon="inline-start" />
						{t('recipes.link.title')}
					</Button>
				}
			/>
			<DialogSheetContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="pr-8 text-xl font-extrabold">{t('recipes.link.title')}</DialogTitle>
				</DialogHeader>
				<LinkForm {...props} onDone={() => setOpen(false)} />
			</DialogSheetContent>
		</DialogSheet>
	);
}
