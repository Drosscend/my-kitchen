import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { errors } from '@vinejs/vine';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { UpdateIngredient } from '#inventory/actions/update_ingredient';
import { AddRecipe } from '#recipes/actions/add_recipe';
import { AddRecipeToShoppingList } from '#recipes/actions/add_recipe_to_shopping_list';
import { DeleteRecipe } from '#recipes/actions/delete_recipe';
import { UpdateRecipe } from '#recipes/actions/update_recipe';
import { RecipeLibraryQuery } from '#recipes/queries/recipe_library_query';
import { RecipeQuery } from '#recipes/queries/recipe_query';
import { RecipeShoppingQuery } from '#recipes/queries/recipe_shopping_query';
import { db } from '#shared/services/db';
import { joinHousehold, ownHousehold } from '#tests/helpers/households';
import { overlap } from '#tests/helpers/overlap';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { RecipeInput } from '#recipes/domain/recipe_schema';

const SOUP: RecipeInput = {
	title: 'Soupe',
	ingredients: [
		{ ref: 'leek', name: 'Poireaux', amount: 3 },
		{ ref: 'cream', name: 'Crème', amount: 20, unit: 'cL' },
	],
	steps: [{ ref: 'cook', content: 'Cuire {leek}.', timerSeconds: 1200 }],
};

/**
 * Ada and Bob share the kitchen of Ada, which has a recipe of soup.
 */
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
		const recipeShopping = await app.container.make(RecipeShoppingQuery);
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

		const reads = [
			await library.execute(eve, household),
			await recipeQuery.execute(eve, household, id),
			await recipeShopping.execute(eve, household, []),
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
		const recipeShopping = await app.container.make(RecipeShoppingQuery);
		const product = { householdId, quantity: 3, unit: 'piece', category: 'vegetables', expiresOn: null } as const;
		await addIngredient.execute(ada, { ...product, name: 'Poireau' });
		const cream = await addIngredient.execute(ada, { ...product, name: 'Crème', category: 'dairy' });
		await update.execute(ada, { householdId, id: valueOf(cream).id, quantity: 0 });

		const needed = ['Poireaux', 'Crème', 'Sel'].map((name) => ({ ref: name, name, amount: null, unit: null }));
		const listed = await recipeShopping.execute(ada, household, needed);
		await db.deleteFrom('shopping_items').execute();
		const unlisted = await recipeShopping.execute(ada, household, needed);

		assert.deepEqual(
			listed?.map(({ status }) => status),
			['in_stock', 'listed', 'missing'],
		);
		assert.deepEqual(
			unlisted?.map(({ status }) => status),
			['in_stock', 'missing', 'missing'],
		);
	});
});
