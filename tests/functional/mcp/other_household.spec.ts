import { test } from '@japa/runner';
import { db } from '#shared/services/db';
import { inDays } from '#tests/helpers/dates';
import { householdPath, joinHousehold, ownHousehold } from '#tests/helpers/households';
import { errorText, issueToken, rpc, rpcResult, structured } from '#tests/helpers/mcp';
import { BREAD } from '#tests/helpers/recipes';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';

const YOGURTS = { name: 'Yaourts', quantity: 4, unit: 'piece', category: 'dairy', expiresOn: inDays(3) };

interface AddedIngredients {
	ingredients: { id: string; batches: { id: string }[] }[];
}

async function storedKitchens() {
	return {
		ingredients: await db.selectFrom('ingredients').selectAll().execute(),
		batches: await db.selectFrom('ingredient_batches').selectAll().execute(),
		shoppingItems: await db.selectFrom('shopping_items').selectAll().execute(),
		shoppingTrips: await db.selectFrom('shopping_trips').selectAll().execute(),
		recipes: await db.selectFrom('recipes').selectAll().execute(),
		recipeIngredients: await db.selectFrom('recipe_ingredients').selectAll().execute(),
		recipeSteps: await db.selectFrom('recipe_steps').selectAll().execute(),
	};
}

test.group('MCP and another household', (group) => {
	group.each.setup(() => resetState());

	test('refuses every object of another household named by its id, and changes nothing', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const adaToken = await issueToken(client, ada);
		const bobToken = await issueToken(client, bob);

		const adaYogurts = await rpc(client, adaToken, 'tools/call', {
			name: 'add_ingredients',
			arguments: { ingredients: [YOGURTS] },
		});

		const bobYogurts = await rpc(client, bobToken, 'tools/call', {
			name: 'add_ingredients',
			arguments: { ingredients: [YOGURTS] },
		});

		const bobItems = await rpc(client, bobToken, 'tools/call', {
			name: 'add_shopping_items',
			arguments: { items: [{ name: 'Lait' }, { name: 'Riz' }] },
		});

		const bobRecipe = await rpc(client, bobToken, 'tools/call', { name: 'add_recipe', arguments: { recipe: BREAD } });

		const [adaIngredient] = structured<AddedIngredients>(adaYogurts).ingredients;
		const [bobIngredient] = structured<AddedIngredients>(bobYogurts).ingredients;
		const [bobItem, bobRice] = structured<{ added: { id: string }[] }>(bobItems).added;

		const bobPurchase = await rpc(client, bobToken, 'tools/call', {
			name: 'store_purchases',
			arguments: { purchases: [{ id: bobRice.id, amount: { quantity: 500, unit: 'g' } }] },
		});

		const { tripId } = structured<{ tripId: string }>(bobPurchase);
		const recipeId = structured<{ recipe: { id: string } }>(bobRecipe).recipe.id;
		const id = bobIngredient.id;
		const batchId = bobIngredient.batches[0].id;
		const before = await storedKitchens();

		const calls = [
			{ name: 'get_recipe', arguments: { id: recipeId } },
			{ name: 'update_recipe', arguments: { id: recipeId, recipe: { ...BREAD, title: 'Pain volé' } } },
			{ name: 'delete_recipe', arguments: { id: recipeId } },
			{ name: 'plan_recipe', arguments: { recipeId, isPlanned: true } },
			{
				name: 'link_recipe_ingredients',
				arguments: { recipeId, links: [{ ref: 'flour', ingredientId: adaIngredient.id }] },
			},
			{ name: 'add_ingredient_batch', arguments: { id, quantity: 1, expiresOn: null } },
			{ name: 'update_ingredient_batch', arguments: { id, batchId, quantity: 1 } },
			{ name: 'update_ingredient_batch', arguments: { id: adaIngredient.id, batchId, quantity: 1 } },
			{ name: 'update_ingredient', arguments: { id, quantity: 0 } },
			{ name: 'consume_ingredients', arguments: { items: [{ id, quantity: 1 }] } },
			{ name: 'remove_ingredient', arguments: { id } },
			{ name: 'update_shopping_item', arguments: { id: bobItem.id, taken: { quantity: 5, unit: 'piece' } } },
			{
				name: 'record_trip_payment',
				arguments: { id: tripId, shop: { name: 'Lidl', town: null }, total: 100, nonFoodTotal: null },
			},
			{ name: 'store_purchases', arguments: { purchases: [{ id: bobItem.id, expiresOn: null }] } },
		];

		const acceptedCalls = [];

		for (const call of calls) {
			const response = await rpc(client, adaToken, 'tools/call', call);

			if (!rpcResult(response).isError) {
				acceptedCalls.push(call.name);
			}
		}

		await rpc(client, adaToken, 'tools/call', {
			name: 'remove_shopping_items',
			arguments: { ids: [bobItem.id] },
		});

		const after = await storedKitchens();
		assert.deepEqual(acceptedCalls, []);
		assert.deepEqual(after, before);
	});

	test('loses a household once its member left or was removed', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const eve = await createUser('eve@example.com');
		await joinHousehold(bob, ada);
		await joinHousehold(eve, ada);
		const adaHouseholdId = await ownHousehold(ada);
		const household = adaHouseholdId.toString();
		const adaPath = await householdPath(ada);
		const adaToken = await issueToken(client, ada);
		const tokens = [await issueToken(client, bob), await issueToken(client, eve)];

		const added = await rpc(client, adaToken, 'tools/call', {
			name: 'add_ingredients',
			arguments: { ingredients: [YOGURTS] },
		});

		const [{ id }] = structured<AddedIngredients>(added).ingredients;

		const listedBefore = [];

		for (const token of tokens) {
			const listed = await rpc(client, token, 'tools/call', { name: 'list_ingredients', arguments: { household } });
			listedBefore.push(structured<{ ingredients: { id: string }[] }>(listed).ingredients.map((item) => item.id));
		}

		await client.delete(`${adaPath}/membership`).loginAs(bob);
		await client.delete(`${adaPath}/members/${eve.id}`).loginAs(ada);

		const refusals = [];

		for (const token of tokens) {
			const listed = await rpc(client, token, 'tools/call', { name: 'list_ingredients', arguments: { household } });

			const removed = await rpc(client, token, 'tools/call', {
				name: 'remove_ingredient',
				arguments: { household, id },
			});

			refusals.push(errorText(listed), errorText(removed));
		}

		assert.deepEqual(listedBefore, [[id], [id]]);

		for (const refusal of refusals) {
			assert.include(refusal, 'Unknown household');
		}

		const ingredients = await db.selectFrom('ingredients').select('id').execute();
		assert.deepEqual(ingredients, [{ id }]);
	});
});
