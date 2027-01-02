import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { errors } from '@vinejs/vine';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import { RemoveIngredient } from '#inventory/actions/remove_ingredient';
import { RemoveShoppingItems } from '#inventory/actions/remove_shopping_items';
import { RestoreShoppingItem } from '#inventory/actions/restore_shopping_item';
import { StorePurchases } from '#inventory/actions/store_purchases';
import { UpdateIngredient } from '#inventory/actions/update_ingredient';
import { UpdateShoppingItem } from '#inventory/actions/update_shopping_item';
import { InventoryQuery } from '#inventory/queries/inventory_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import { AddRecipe } from '#recipes/actions/add_recipe';
import { DeleteRecipe } from '#recipes/actions/delete_recipe';
import { LinkRecipeIngredients } from '#recipes/actions/link_recipe_ingredients';
import { PlanRecipe } from '#recipes/actions/plan_recipe';
import { TakeOutRecipe } from '#recipes/actions/take_out_recipe';
import { UpdateRecipe } from '#recipes/actions/update_recipe';
import { PlannedRecipesQuery } from '#recipes/queries/planned_recipes_query';
import { RecipeLibraryQuery } from '#recipes/queries/recipe_library_query';
import { RecipePantryQuery } from '#recipes/queries/recipe_pantry_query';
import { RecipeQuery } from '#recipes/queries/recipe_query';
import { db } from '#shared/services/db';
import { joinHousehold, ownHousehold } from '#tests/helpers/households';
import { overlap } from '#tests/helpers/overlap';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';
import type { RecipeInput } from '#recipes/domain/recipe_schema';

const SOUP: RecipeInput = {
	title: 'Soupe',
	ingredients: [
		{ ref: 'leek', name: 'Poireaux', amount: 3 },
		{ ref: 'cream', name: 'Crème', amount: 20, unit: 'cL' },
	],
	steps: [{ ref: 'cook', content: 'Cuire {leek}.', timerSeconds: 1200 }],
};

async function sharedLibrary() {
	const ada = await createUser('ada@example.com');
	const bob = await createUser('bob@example.com');
	await joinHousehold(bob, ada);
	const household = await ownHousehold(ada);
	const householdId = household.toString();
	const addRecipe = await app.container.make(AddRecipe);
	const added = await addRecipe.execute(ada, { householdId, recipe: SOUP });

	return { ada, bob, household, householdId, id: valueOf(added).id };
}

async function storedRecipes() {
	return {
		recipes: await db.selectFrom('recipes').selectAll().orderBy('id').execute(),
		ingredients: await db.selectFrom('recipe_ingredients').selectAll().orderBy('id').execute(),
		steps: await db.selectFrom('recipe_steps').selectAll().orderBy('id').execute(),
		shoppingItems: await db.selectFrom('shopping_items').selectAll().orderBy('id').execute(),
	};
}

const STEW = {
	title: 'Ragoût',
	ingredients: [
		{ ref: 'onion', name: 'Oignons jaunes', amount: 2 },
		{ ref: 'carrot', name: 'Carottes', amount: 600, unit: 'g' },
		{ ref: 'rice', name: 'Riz', amount: 1, unit: 'kg' },
		{ ref: 'salt', name: 'Sel', amount: 1, unit: 'pincée' },
	],
	steps: [],
};

async function stockedPantry(user: User, householdId: string) {
	const addIngredient = await app.container.make(AddIngredient);
	const fresh = { householdId, category: 'vegetables', expiresOn: null } as const;
	const onions = await addIngredient.execute(user, { ...fresh, name: 'Oignons', quantity: 4, unit: 'piece' });
	const carrots = await addIngredient.execute(user, { ...fresh, name: 'Carottes', quantity: 700, unit: 'g' });

	const rice = await addIngredient.execute(user, {
		householdId,
		name: 'Riz',
		quantity: 500,
		unit: 'g',
		container: 'packet',
		size: 500,
		category: 'starches',
	});

	return { onions: valueOf(onions).id, carrots: valueOf(carrots).id, rice: valueOf(rice).id };
}

/**
 * 4 onions, 700 g of carrots and 500 g of rice, with two recipes to plan.
 */
async function plannedKitchen() {
	const { ada, household, householdId, id } = await sharedLibrary();
	const pantry = await stockedPantry(ada, householdId);
	const addRecipe = await app.container.make(AddRecipe);
	const updateRecipe = await app.container.make(UpdateRecipe);
	const planRecipe = await app.container.make(PlanRecipe);
	const shoppingList = await app.container.make(ShoppingListQuery);
	await updateRecipe.execute(ada, { householdId, id, recipe: STEW });

	const risotto = await addRecipe.execute(ada, {
		householdId,
		recipe: {
			title: 'Risotto',
			ingredients: [
				{ ref: 'onion', name: 'Oignons (émincés)', amount: 2.5 },
				{ ref: 'rice', name: 'riz', amount: 300, unit: 'g' },
				{ ref: 'water', name: 'Eau', amount: 1, unit: 'L' },
			],
			steps: [],
		},
	});

	const ids = { stew: id, risotto: valueOf(risotto).id };

	const items = async () => {
		const listed = await shoppingList.execute(ada, household);

		return (listed ?? []).toSorted((a, b) => a.name.localeCompare(b.name));
	};

	return {
		ada,
		household,
		householdId,
		pantry,
		ids,
		plan: (recipe: keyof typeof ids, isPlanned: boolean) =>
			planRecipe.execute(ada, { householdId, recipeId: ids[recipe], isPlanned }),
		listed: async () => {
			const listed = await items();

			return listed.map(({ name, wanted }) => [name, wanted?.quantity ?? null, wanted?.unit ?? null]);
		},
		itemOf: async (name: string) => {
			const listed = await items();

			return listed.find((item) => item.name === name)?.id ?? '';
		},
	};
}

test.group('Recipe operations', (group) => {
	group.each.setup(() => resetState());

	test('answers a stranger as if the household did not exist, and changes nothing', async ({ assert }) => {
		const { household, householdId, id } = await sharedLibrary();
		const eve = await createUser('eve@example.com');
		const addRecipe = await app.container.make(AddRecipe);
		const updateRecipe = await app.container.make(UpdateRecipe);
		const deleteRecipe = await app.container.make(DeleteRecipe);
		const planRecipe = await app.container.make(PlanRecipe);
		const library = await app.container.make(RecipeLibraryQuery);
		const recipeQuery = await app.container.make(RecipeQuery);
		const recipePantry = await app.container.make(RecipePantryQuery);
		const before = await storedRecipes();

		const refusals = [
			await addRecipe.execute(eve, { householdId, recipe: SOUP }),
			await addRecipe.execute(eve, { householdId: 'unknown', recipe: SOUP }),
			await updateRecipe.execute(eve, { householdId, id, recipe: SOUP }),
			await updateRecipe.execute(eve, { householdId, id: 'unknown', recipe: SOUP }),
			await deleteRecipe.execute(eve, { householdId, id }),
			await planRecipe.execute(eve, { householdId, recipeId: id, isPlanned: true }),
		];

		for (const refusal of refusals) {
			assert.deepEqual(refusal, { ok: false, error: { type: 'household_not_found' } });
		}

		const linkRecipe = await app.container.make(LinkRecipeIngredients);
		const takeOut = await app.container.make(TakeOutRecipe);
		const boxes = [{ count: 2, state: 'fresh', expiresOn: null } as const];

		for (const refusal of [
			await linkRecipe.execute(eve, { householdId, recipeId: id, links: [{ ref: 'leek', ingredientId: null }] }),
			await takeOut.execute(eve, { householdId, recipeId: id, used: [], boxes }),
		]) {
			assert.deepEqual(refusal, { ok: false, error: { type: 'household_not_found' } });
		}

		const reads = [
			await library.execute(eve, household),
			await recipeQuery.execute(eve, household, id),
			await recipePantry.execute(eve, household, []),
		];

		assert.deepEqual(reads, [null, null, null]);
		const after = await storedRecipes();
		assert.deepEqual(after, before);
	});

	test('keeps a recipe out of reach through another household of the actor', async ({ assert }) => {
		const { bob, household, id } = await sharedLibrary();
		const bobHousehold = await ownHousehold(bob);
		const householdId = bobHousehold.toString();
		const updateRecipe = await app.container.make(UpdateRecipe);
		const deleteRecipe = await app.container.make(DeleteRecipe);
		const recipeQuery = await app.container.make(RecipeQuery);

		const updated = await updateRecipe.execute(bob, { householdId, id, recipe: SOUP });
		const deleted = await deleteRecipe.execute(bob, { householdId, id });
		const read = await recipeQuery.execute(bob, bobHousehold, id);
		const reachable = await recipeQuery.execute(bob, household, id);

		assert.deepEqual(updated, { ok: false, error: { type: 'recipe_not_found' } });
		assert.deepEqual(deleted, updated);
		assert.isNull(read);
		assert.equal(reachable?.title, 'Soupe');
	});

	test('applies one rule to a recipe, whether it is added or updated', async ({ assert }) => {
		const { ada, householdId, id } = await sharedLibrary();
		const addRecipe = await app.container.make(AddRecipe);
		const updateRecipe = await app.container.make(UpdateRecipe);
		const [leek] = SOUP.ingredients;
		const [cook] = SOUP.steps;

		const invalid: RecipeInput[] = [
			{ ...SOUP, title: '  ' },
			{ ...SOUP, title: 'a'.repeat(201) },
			{ ...SOUP, description: 'a'.repeat(20_001) },
			{ ...SOUP, notes: 'a'.repeat(20_001) },
			{ ...SOUP, baseServings: 0 },
			{ ...SOUP, baseServings: 2.5 },
			{ ...SOUP, baseServings: 1001 },
			{ ...SOUP, ingredients: [{ ...leek, name: ' ' }] },
			{ ...SOUP, ingredients: [{ ...leek, amount: -1 }] },
			{ ...SOUP, steps: [{ ...cook, content: ' ' }] },
			{ ...SOUP, steps: [{ ...cook, content: 'a'.repeat(20_001) }] },
			{ ...SOUP, steps: [{ ...cook, timerSeconds: 0 }] },
			{ ...SOUP, steps: [{ ...cook, timerSeconds: 2 ** 31 }] },
		];

		for (const recipe of invalid) {
			await assert.rejects(() => addRecipe.execute(ada, { householdId, recipe }), errors.E_VALIDATION_ERROR);
			await assert.rejects(() => updateRecipe.execute(ada, { householdId, id, recipe }), errors.E_VALIDATION_ERROR);
		}

		const longest: RecipeInput = {
			title: 'a'.repeat(200),
			description: 'a'.repeat(20_000),
			baseServings: 1000,
			notes: 'a'.repeat(20_000),
			ingredients: [],
			steps: [{ ...cook, content: 'a'.repeat(20_000), timerSeconds: 365 * 86_400 }],
		};

		const added = await addRecipe.execute(ada, { householdId, recipe: longest });
		const updated = await updateRecipe.execute(ada, { householdId, id, recipe: longest });

		assert.isTrue(added.ok);
		assert.isTrue(updated.ok);
	});

	test('keeps the recipe of the last member who saves it', async ({ assert }) => {
		const { ada, bob, household, householdId, id } = await sharedLibrary();
		const updateRecipe = await app.container.make(UpdateRecipe);
		const recipeQuery = await app.container.make(RecipeQuery);

		await overlap(
			() => updateRecipe.execute(ada, { householdId, id, recipe: { ...SOUP, title: 'Soupe d’Ada', notes: 'Sel' } }),
			() => updateRecipe.execute(bob, { householdId, id, recipe: { ...SOUP, title: 'Soupe de Bob' } }),
		);

		const stored = await recipeQuery.execute(ada, household, id);
		assert.containsSubset(stored, { title: 'Soupe de Bob', notes: null });
		assert.lengthOf(stored?.ingredients ?? [], 2);
	});

	test('does not find a recipe deleted while it is saved', async ({ assert }) => {
		const { ada, bob, householdId, id } = await sharedLibrary();
		const updateRecipe = await app.container.make(UpdateRecipe);
		const deleteRecipe = await app.container.make(DeleteRecipe);

		const updated = await overlap(
			() => deleteRecipe.execute(ada, { householdId, id }),
			() => updateRecipe.execute(bob, { householdId, id, recipe: SOUP }),
		);

		assert.deepEqual(updated, { ok: false, error: { type: 'recipe_not_found' } });
	});

	test('tells what the kitchen has of a recipe, a product used up being on the list', async ({ assert }) => {
		const { ada, household, householdId } = await sharedLibrary();
		const addIngredient = await app.container.make(AddIngredient);
		const update = await app.container.make(UpdateIngredient);
		const recipePantry = await app.container.make(RecipePantryQuery);
		const product = { householdId, quantity: 3, unit: 'piece', category: 'vegetables', expiresOn: null } as const;
		await addIngredient.execute(ada, { ...product, name: 'Poireau' });
		const cream = await addIngredient.execute(ada, { ...product, name: 'Crème', category: 'dairy' });
		await update.execute(ada, { householdId, id: valueOf(cream).id, quantity: 0 });

		const needed = ['Poireaux', 'Crème', 'Sel'].map((name) => ({
			ref: name,
			name,
			amount: null,
			unit: null,
			ingredientId: null,
		}));

		const listed = await recipePantry.execute(ada, household, needed);
		await db.deleteFrom('shopping_items').execute();
		const unlisted = await recipePantry.execute(ada, household, needed);

		assert.deepEqual(
			listed?.map(({ isInStock, isListed }) => [isInStock, isListed]),
			[
				[true, false],
				[false, true],
				[false, false],
			],
		);
		assert.deepEqual(
			unlisted?.map(({ isListed }) => isListed),
			[false, false, false],
		);
	});

	test('lists what the planned recipes lack together, and follows the stock', async ({ assert }) => {
		const { ada, household, householdId, plan, listed, pantry } = await plannedKitchen();
		const planned = await app.container.make(PlannedRecipesQuery);
		const update = await app.container.make(UpdateIngredient);

		await plan('stew', true);
		const alone = await listed();
		await plan('risotto', true);
		const together = await listed();
		const recipes = await planned.execute(ada, household);
		await update.execute(ada, { householdId, id: pantry.rice, quantity: 1200 });
		const restocked = await listed();
		await plan('stew', false);
		const left = await listed();

		assert.deepEqual(alone, [
			['Riz', 500, 'g'],
			['Sel', 1000, 'g'],
		]);
		assert.deepEqual(together, [
			['Oignons', 1, 'piece'],
			['Riz', 1000, 'g'],
			['Sel', 1000, 'g'],
		]);
		assert.deepEqual(
			recipes?.map(({ title, toBuyCount }) => [title, toBuyCount]),
			[
				['Ragoût', 3],
				['Risotto', 2],
			],
		);
		assert.deepEqual(restocked, [
			['Oignons', 1, 'piece'],
			['Riz', 500, 'g'],
			['Sel', 1000, 'g'],
		]);
		assert.deepEqual(left, []);
	});

	test('leaves what a member asked for or took when a recipe is no longer planned', async ({ assert }) => {
		const { ada, householdId, plan, listed, itemOf } = await plannedKitchen();
		const addItems = await app.container.make(AddShoppingItems);
		const updateItem = await app.container.make(UpdateShoppingItem);
		await addItems.execute(ada, { householdId, items: [{ name: 'Sel' }] });
		await plan('stew', true);
		await updateItem.execute(ada, { householdId, id: await itemOf('Riz'), taken: { quantity: 500, unit: 'g' } });

		await plan('stew', false);

		const left = await listed();
		assert.deepEqual(left, [
			['Riz', 500, 'g'],
			['Sel', 1000, 'g'],
		]);
	});

	test('keeps the name of what a planned recipe needs, until it needs it no more', async ({ assert }) => {
		const { ada, householdId, plan, listed, itemOf } = await plannedKitchen();
		const addItems = await app.container.make(AddShoppingItems);
		const updateItem = await app.container.make(UpdateShoppingItem);
		await addItems.execute(ada, { householdId, items: [{ name: 'Sel' }] });
		const rename = async () => updateItem.execute(ada, { householdId, id: await itemOf('Sel'), name: 'Gros sel' });

		await plan('stew', true);
		const refused = await rename();
		await plan('stew', false);
		await rename();

		const left = await listed();
		assert.deepEqual(refused, { ok: false, error: { type: 'name_from_recipe' } });
		assert.deepEqual(left, [['Gros sel', 1000, 'g']]);
	});

	test('buys at least what the recipes need, unless a member then says less', async ({ assert }) => {
		const { ada, householdId, plan, listed, itemOf } = await plannedKitchen();
		const addItems = await app.container.make(AddShoppingItems);
		const updateItem = await app.container.make(UpdateShoppingItem);
		await addItems.execute(ada, { householdId, items: [{ name: 'Riz', amount: { quantity: 300, unit: 'g' } }] });

		await plan('stew', true);
		const needed = await listed();
		await updateItem.execute(ada, { householdId, id: await itemOf('Riz'), wanted: { quantity: 400, unit: 'g' } });
		const less = await listed();
		await plan('risotto', true);
		const more = await listed();
		await plan('risotto', false);
		await plan('stew', false);
		const left = await listed();

		assert.deepInclude(needed, ['Riz', 500, 'g']);
		assert.deepInclude(less, ['Riz', 400, 'g']);
		assert.deepInclude(more, ['Riz', 1000, 'g']);
		assert.deepEqual(left, [['Riz', 400, 'g']]);
	});

	test('keeps off the list what a member declined, until the recipes need more', async ({ assert }) => {
		const { ada, householdId, plan, listed, itemOf } = await plannedKitchen();
		const removeItems = await app.container.make(RemoveShoppingItems);
		const restoreItem = await app.container.make(RestoreShoppingItem);
		const addIngredient = await app.container.make(AddIngredient);
		await plan('stew', true);

		const removal = await removeItems.execute(ada, { householdId, ids: [await itemOf('Riz')] });
		const milk = { name: 'Lait', quantity: 1, unit: 'piece', category: 'dairy', expiresOn: null } as const;
		await addIngredient.execute(ada, { householdId, ...milk });
		const declined = await listed();

		const [removed] = valueOf(removal);

		const restored = await restoreItem.execute(ada, {
			householdId,
			ingredientId: removed.ingredientId,
			name: removed.name,
			wanted: removed.askedAmount,
			taken: removed.taken,
			askedBy: removed.askedBy,
			isAnswered: removed.need?.isAnswered ?? false,
			category: removed.category,
			state: removed.state,
			createdAt: removed.createdAt.toISOString(),
		});

		const undone = await listed();
		await removeItems.execute(ada, { householdId, ids: [await itemOf('Riz')] });
		await plan('risotto', true);
		const more = await listed();

		assert.deepEqual(declined, [['Sel', 1000, 'g']]);
		assert.isTrue(valueOf(restored).isRestored);
		assert.deepEqual(undone, [
			['Riz', 500, 'g'],
			['Sel', 1000, 'g'],
		]);
		assert.deepInclude(more, ['Riz', 1000, 'g']);
		await plan('risotto', false);
		await plan('stew', false);
		const left = await db.selectFrom('shopping_items').selectAll().execute();
		assert.lengthOf(left, 0);
	});

	test('brings back with an item the lesser quantity a member said', async ({ assert }) => {
		const { ada, householdId, plan, listed, itemOf } = await plannedKitchen();
		const updateItem = await app.container.make(UpdateShoppingItem);
		const removeItems = await app.container.make(RemoveShoppingItems);
		const restoreItem = await app.container.make(RestoreShoppingItem);
		await plan('stew', true);
		const id = await itemOf('Riz');
		await updateItem.execute(ada, { householdId, id, wanted: { quantity: 400, unit: 'g' } });
		const removal = await removeItems.execute(ada, { householdId, ids: [id] });
		const [removed] = valueOf(removal);

		await restoreItem.execute(ada, {
			householdId,
			ingredientId: removed.ingredientId,
			name: removed.name,
			wanted: removed.askedAmount,
			taken: removed.taken,
			askedBy: removed.askedBy,
			isAnswered: removed.need?.isAnswered ?? false,
			category: removed.category,
			state: removed.state,
			createdAt: removed.createdAt.toISOString(),
		});

		const undone = await listed();
		assert.deepInclude(undone, ['Riz', 400, 'g']);
	});

	test('lists apart two products of the recipes only an accent tells apart', async ({ assert }) => {
		const { ada, householdId, ids, plan, listed } = await plannedKitchen();
		const updateRecipe = await app.container.make(UpdateRecipe);

		const ingredients = [
			{ ref: 'pasta', name: 'Pâtes', amount: 200, unit: 'g' },
			{ ref: 'spread', name: 'Pâté', amount: 100, unit: 'g' },
		];

		await updateRecipe.execute(ada, { householdId, id: ids.stew, recipe: { ...STEW, ingredients } });
		await plan('stew', true);

		const items = await listed();
		assert.sameDeepMembers(items, [
			['Pâtes', 500, 'g'],
			['Pâté', 100, 'g'],
		]);
	});

	test('lists what a purchase too small still lacks, and forgets the plan once cooked', async ({ assert }) => {
		const { ada, household, householdId, ids, plan, listed, itemOf, pantry } = await plannedKitchen();
		const storePurchases = await app.container.make(StorePurchases);
		const takeOut = await app.container.make(TakeOutRecipe);
		const library = await app.container.make(RecipeLibraryQuery);
		const updateItem = await app.container.make(UpdateShoppingItem);
		await plan('stew', true);
		await updateItem.execute(ada, { householdId, id: await itemOf('Riz'), wanted: { quantity: 200, unit: 'g' } });

		const bought = { amount: { quantity: 200, unit: 'g' }, expiresOn: null } as const;
		await storePurchases.execute(ada, { householdId, purchases: [{ id: await itemOf('Riz'), ...bought }] });
		const lacking = await listed();

		await takeOut.execute(ada, {
			householdId,
			recipeId: ids.stew,
			used: [{ ref: 'rice', ingredientId: pantry.rice, quantity: 300, unit: 'g' }],
		});

		const cooked = await listed();
		const recipes = await library.execute(ada, household);

		assert.deepEqual(lacking, [
			['Riz', 300, 'g'],
			['Sel', 1000, 'g'],
		]);
		assert.deepEqual(cooked, []);
		assert.isTrue(recipes?.every(({ isPlanned }) => !isPlanned));
	});

	test('suggests a product by a close name, and keeps the one a member confirms', async ({ assert }) => {
		const { ada, household, householdId, id } = await sharedLibrary();
		const pantry = await stockedPantry(ada, householdId);
		const linkRecipe = await app.container.make(LinkRecipeIngredients);
		const updateRecipe = await app.container.make(UpdateRecipe);
		const recipeQuery = await app.container.make(RecipeQuery);
		const recipePantry = await app.container.make(RecipePantryQuery);
		const removeIngredient = await app.container.make(RemoveIngredient);

		const linkOf = async (ref: string) => {
			const recipe = await recipeQuery.execute(ada, household, id);

			return recipe?.ingredients.find((ingredient) => ingredient.ref === ref)?.ingredientId;
		};

		await updateRecipe.execute(ada, { householdId, id, recipe: STEW });
		const read = await recipeQuery.execute(ada, household, id);
		const suggested = await recipePantry.execute(ada, household, read?.ingredients ?? []);

		await linkRecipe.execute(ada, {
			householdId,
			recipeId: id,
			links: [
				{ ref: 'onion', ingredientId: pantry.onions },
				{ ref: 'carrot', ingredientId: pantry.carrots },
			],
		});
		const library = await app.container.make(RecipeLibraryQuery);
		const [summary] = (await library.execute(ada, household)) ?? [];
		const linked = [await linkOf('onion'), await linkOf('carrot')];

		const [onion, ...others] = STEW.ingredients;
		await updateRecipe.execute(ada, {
			householdId,
			id,
			recipe: { ...STEW, ingredients: [{ ...onion, name: 'Échalotes' }, ...others] },
		});
		const edited = [await linkOf('onion'), await linkOf('carrot')];
		await removeIngredient.execute(ada, { householdId, id: pantry.carrots });
		const removed = await linkOf('carrot');

		assert.deepEqual(
			suggested?.map(({ product, isSuggested, isInStock }) => [product?.name, isSuggested, isInStock]),
			[
				['Oignons', true, null],
				['Carottes', false, true],
				['Riz', false, false],
				[undefined, false, false],
			],
		);
		assert.equal(summary.missingCount, 2);
		assert.deepEqual(linked, [pantry.onions, pantry.carrots]);
		assert.deepEqual(edited, [null, pantry.carrots]);
		assert.isNull(removed);
	});

	test('refuses to link a product of another household', async ({ assert }) => {
		const { ada, householdId, id } = await sharedLibrary();
		const eve = await createUser('eve@example.com');
		const eveHousehold = await ownHousehold(eve);
		const { onions } = await stockedPantry(eve, eveHousehold.toString());
		const linkRecipe = await app.container.make(LinkRecipeIngredients);
		const takeOut = await app.container.make(TakeOutRecipe);

		const linked = await linkRecipe.execute(ada, {
			householdId,
			recipeId: id,
			links: [{ ref: 'leek', ingredientId: onions }],
		});

		const taken = await takeOut.execute(ada, {
			householdId,
			recipeId: id,
			used: [{ ref: 'leek', ingredientId: onions, quantity: 1, unit: 'piece' }],
		});

		assert.deepEqual(linked, { ok: false, error: { type: 'ingredient_not_found', id: onions } });
		assert.deepEqual(taken, linked);
	});

	test('takes out what was cooked, stores the boxes, and changes nothing when a quantity is refused', async ({
		assert,
	}) => {
		const { ada, householdId, id } = await sharedLibrary();
		const pantry = await stockedPantry(ada, householdId);
		const updateRecipe = await app.container.make(UpdateRecipe);
		const takeOut = await app.container.make(TakeOutRecipe);
		const inventory = await app.container.make(InventoryQuery);
		await updateRecipe.execute(ada, { householdId, id, recipe: STEW });
		const rice = { ref: 'rice', ingredientId: pantry.rice, quantity: 1, unit: 'piece', container: 'packet' } as const;

		const refused = await takeOut.execute(ada, {
			householdId,
			recipeId: id,
			used: [rice, { ref: 'carrot', ingredientId: pantry.carrots, quantity: 3, unit: 'piece' }],
		});

		const before = await inventory.execute(ada, { householdId });

		const taken = await takeOut.execute(ada, {
			householdId,
			recipeId: id,
			used: [rice, { ref: 'carrot', ingredientId: pantry.carrots, quantity: 200, unit: 'g' }],
			boxes: [
				{ count: 2, state: 'frozen', expiresOn: null },
				{ count: 1, state: 'fresh', expiresOn: null },
			],
		});

		const after = await inventory.execute(ada, { householdId });

		assert.deepEqual(refused, { ok: false, error: { type: 'incompatible_unit', name: 'Carottes' } });
		assert.lengthOf(before ?? [], 3);
		assert.equal(valueOf(taken).storedBoxes, 3);
		assert.sameDeepMembers(after?.map(({ name, quantity, state }) => [name, quantity, state]) ?? [], [
			['Oignons', 4, 'fresh'],
			['Carottes', 500, 'fresh'],
			['Riz', 0, 'dry'],
			['Ragoût', 2, 'frozen'],
			['Ragoût', 1, 'fresh'],
		]);
	});
});
