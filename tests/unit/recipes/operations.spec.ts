import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { errors } from '@vinejs/vine';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { RemoveIngredient } from '#inventory/actions/remove_ingredient';
import { UpdateIngredient } from '#inventory/actions/update_ingredient';
import { InventoryQuery } from '#inventory/queries/inventory_query';
import { AddRecipe } from '#recipes/actions/add_recipe';
import { AddRecipeToShoppingList } from '#recipes/actions/add_recipe_to_shopping_list';
import { DeleteRecipe } from '#recipes/actions/delete_recipe';
import { LinkRecipeIngredients } from '#recipes/actions/link_recipe_ingredients';
import { TakeOutRecipe } from '#recipes/actions/take_out_recipe';
import { UpdateRecipe } from '#recipes/actions/update_recipe';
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

test.group('Recipe operations', (group) => {
	group.each.setup(() => resetState());

	test('answers a stranger as if the household did not exist, and changes nothing', async ({ assert }) => {
		const { household, householdId, id } = await sharedLibrary();
		const eve = await createUser('eve@example.com');
		const addRecipe = await app.container.make(AddRecipe);
		const updateRecipe = await app.container.make(UpdateRecipe);
		const deleteRecipe = await app.container.make(DeleteRecipe);
		const addToShoppingList = await app.container.make(AddRecipeToShoppingList);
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
		];

		for (const refusal of refusals) {
			assert.deepEqual(refusal, { ok: false, error: { type: 'household_not_found' } });
		}

		const listed = await addToShoppingList.execute(eve, { householdId, recipeId: id, refs: ['leek'] });
		assert.deepEqual(listed, { ok: false, error: { type: 'recipe_not_found' } });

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

	test('lists nothing when an ingredient picked is no longer in the recipe', async ({ assert }) => {
		const { ada, bob, householdId, id } = await sharedLibrary();
		const updateRecipe = await app.container.make(UpdateRecipe);
		const addToShoppingList = await app.container.make(AddRecipeToShoppingList);
		const [leek] = SOUP.ingredients;
		await updateRecipe.execute(bob, { householdId, id, recipe: { ...SOUP, ingredients: [leek] } });

		const stale = await addToShoppingList.execute(ada, { householdId, recipeId: id, refs: ['leek', 'cream'] });
		const listed = await db.selectFrom('shopping_items').select('name').execute();
		const current = await addToShoppingList.execute(ada, { householdId, recipeId: id, refs: ['leek'] });

		assert.deepEqual(stale, { ok: false, error: { type: 'ingredients_changed' } });
		assert.lengthOf(listed, 0);
		assert.lengthOf(valueOf(current).added, 1);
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
