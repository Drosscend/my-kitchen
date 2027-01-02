import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { RecipeLibraryQuery } from '#recipes/queries/recipe_library_query';
import { inDays } from '#tests/helpers/dates';
import { householdPath, joinHousehold, ownHousehold } from '#tests/helpers/households';
import { errorText, issueToken, rpc, rpcResult, structured } from '#tests/helpers/mcp';
import { addRecipe, BREAD, storedRecipes } from '#tests/helpers/recipes';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';

const FLOUR = { name: 'Farine', quantity: 500, unit: 'g', category: 'starches' };

class UnavailableRecipeLibraryQuery extends RecipeLibraryQuery {
	override async execute(): Promise<never> {
		throw new Error('connect ECONNREFUSED 10.0.0.5:5432');
	}
}

test.group('MCP', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('refuses requests without a valid access token', async ({ client, assert }) => {
		const missing = await rpc(client, null, 'tools/list', {});
		const wrong = await rpc(client, 'not-a-real-token-value', 'tools/list', {});

		missing.assertStatus(401);
		assert.include(
			missing.header('www-authenticate'),
			'resource_metadata="http://localhost:3333/.well-known/oauth-protected-resource/mcp"',
		);
		wrong.assertStatus(401);
		assert.include(wrong.header('www-authenticate'), 'error="invalid_token"');
	});

	test('reads no body from a stranger', async ({ client }) => {
		const response = await client.post('/mcp').header('content-type', 'application/json').json('{ not json');

		response.assertStatus(401);
	});

	test('limits the requests of an account', async ({ client }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const adaToken = await issueToken(client, ada);
		const bobToken = await issueToken(client, bob);

		for (let request = 0; request < 300; request++) {
			await client.get('/mcp').bearerToken(adaToken);
		}

		const refused = await rpc(client, adaToken, 'tools/list', {});
		const served = await rpc(client, bobToken, 'tools/list', {});

		refused.assertStatus(429);
		served.assertStatus(200);
	});

	test('introduces itself with the site name and icon', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);

		const response = await rpc(client, token, 'initialize', {
			protocolVersion: '2025-11-25',
			capabilities: {},
			clientInfo: { name: 'tests', version: '0' },
		});

		response.assertStatus(200);
		const serverInfo = rpcResult(response).serverInfo;
		assert.equal(serverInfo?.title, 'Mon Garde-Manger');
		assert.equal(serverInfo?.websiteUrl, 'http://localhost:3333');
		assert.equal(serverInfo?.icons?.[0]?.src, 'http://localhost:3333/favicon-192.png');
		assert.include(rpcResult(response).instructions, 'list_households');
	});

	test('holds no stream open for changes it never announces', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);

		const response = await client
			.post('/mcp')
			.bearerToken(token)
			.header('accept', 'application/json, text/event-stream')
			.header('mcp-protocol-version', '2026-07-28')
			.header('mcp-method', 'subscriptions/listen')
			.json({
				jsonrpc: '2.0',
				id: 1,
				method: 'subscriptions/listen',
				params: {
					notifications: { toolsListChanged: true },
					_meta: {
						'io.modelcontextprotocol/protocolVersion': '2026-07-28',
						'io.modelcontextprotocol/clientCapabilities': {},
					},
				},
			});

		response.assertStatus(200);
		assert.include(response.text(), '"resultType":"complete"');
	}).timeout(5000);

	test('lists the tools and reads the pantry of the token owner only', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const token = await issueToken(client, ada);
		const bobPath = await householdPath(bob);
		await client.post(`${bobPath}/inventory`).loginAs(bob).form({
			name: 'Secret de Bob',
			quantity: 1,
			unit: 'piece',
			category: 'other',
			state: 'fresh',
			lowStockThreshold: 0,
		});

		const tools = await rpc(client, token, 'tools/list', {});

		const added = await rpc(client, token, 'tools/call', {
			name: 'add_ingredients',
			arguments: { ingredients: [FLOUR] },
		});

		const listed = await rpc(client, token, 'tools/call', {
			name: 'list_ingredients',
			arguments: {},
		});

		tools.assertStatus(200);
		assert.sameMembers(rpcResult(tools).tools?.map((tool) => tool.name) ?? [], [
			'list_households',
			'list_ingredients',
			'add_ingredients',
			'update_ingredient',
			'add_ingredient_batch',
			'update_ingredient_batch',
			'consume_ingredients',
			'remove_ingredient',
			'list_shopping_items',
			'add_shopping_items',
			'update_shopping_item',
			'remove_shopping_items',
			'store_purchases',
			'list_shopping_trips',
			'record_trip_payment',
			'add_shopping_trip',
			'list_recipes',
			'get_recipe',
			'add_recipe',
			'update_recipe',
			'delete_recipe',
			'plan_recipe',
			'link_recipe_ingredients',
		]);
		assert.containsSubset(structured(added), { ingredients: [{ name: 'Farine', state: 'dry' }] });
		assert.deepEqual(
			structured<{ ingredients: { name: string }[] }>(listed).ingredients.map((item) => item.name),
			['Farine'],
		);
	});

	test('files a household product without a state nor a date', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);
		const soap = { name: 'Savon', quantity: 1, unit: 'piece', category: 'household', state: 'fresh' };

		const added = await rpc(client, token, 'tools/call', {
			name: 'add_ingredients',
			arguments: { ingredients: [{ ...soap, expiresOn: inDays(1) }] },
		});

		const listed = await rpc(client, token, 'tools/call', {
			name: 'add_shopping_items',
			arguments: { items: [{ name: 'Lessive' }, { name: 'Bidule' }] },
		});

		assert.containsSubset(structured(added), {
			ingredients: [
				{ name: 'Savon', category: 'household', state: 'dry', batches: [{ quantity: 1, expiresOn: null }] },
			],
		});
		assert.containsSubset(structured(listed), {
			added: [
				{ name: 'Lessive', category: 'household' },
				{ name: 'Bidule', category: 'other' },
			],
		});
	});

	test('finds an ingredient whatever its accents and ligatures', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);
		await rpc(client, token, 'tools/call', {
			name: 'add_ingredients',
			arguments: { ingredients: [{ ...FLOUR, name: 'Œufs' }] },
		});
		await rpc(client, token, 'tools/call', { name: 'add_ingredients', arguments: { ingredients: [FLOUR] } });

		const listed = await rpc(client, token, 'tools/call', {
			name: 'list_ingredients',
			arguments: { search: 'oeuf' },
		});

		assert.deepEqual(
			structured<{ ingredients: { name: string }[] }>(listed).ingredients.map((item) => item.name),
			['Œufs'],
		);
	});

	test('consumes ingredients and reports business errors as tool errors', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);

		const added = await rpc(client, token, 'tools/call', {
			name: 'add_ingredients',
			arguments: { ingredients: [FLOUR] },
		});

		const id = structured<{ ingredients: { id: string }[] }>(added).ingredients[0].id;

		const consumed = await rpc(client, token, 'tools/call', {
			name: 'consume_ingredients',
			arguments: { items: [{ id, quantity: 800 }] },
		});

		const unknown = await rpc(client, token, 'tools/call', {
			name: 'remove_ingredient',
			arguments: { id: 'nope' },
		});

		assert.containsSubset(structured(consumed), {
			ingredients: [{ id, quantity: 0 }],
			addedToShoppingList: ['Farine'],
		});
		assert.include(errorText(unknown), 'Ingrédient introuvable');
	});

	test('gives no date of a household that follows none', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);
		const path = await householdPath(ada);
		const cream = { name: 'Crème', quantity: 2, unit: 'piece', category: 'dairy', expiresOn: inDays(1) };

		const added = await rpc(client, token, 'tools/call', {
			name: 'add_ingredients',
			arguments: { ingredients: [cream] },
		});

		const { id } = structured<{ ingredients: { id: string }[] }>(added).ingredients[0];
		await client.put(`${path}/inventory-settings`).loginAs(ada).form({ tracksExpiry: false });
		const listed = await rpc(client, token, 'tools/call', { name: 'list_ingredients', arguments: {} });

		const consumed = await rpc(client, token, 'tools/call', {
			name: 'consume_ingredients',
			arguments: { items: [{ id, quantity: 1 }] },
		});

		assert.containsSubset(structured(added), { ingredients: [{ batches: [{ expiresOn: cream.expiresOn }] }] });
		assert.containsSubset(structured(listed), { tracksExpiry: false, ingredients: [{ expiresOn: null }] });
		assert.containsSubset(structured(consumed), {
			ingredients: [{ batches: [{ expiresOn: null, expiryKind: null }] }],
		});
	});

	test('consumes nothing when one of the ingredients is unknown', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);

		const added = await rpc(client, token, 'tools/call', {
			name: 'add_ingredients',
			arguments: { ingredients: [FLOUR] },
		});

		const id = structured<{ ingredients: { id: string }[] }>(added).ingredients[0].id;

		const consumed = await rpc(client, token, 'tools/call', {
			name: 'consume_ingredients',
			arguments: {
				items: [
					{ id, quantity: 100 },
					{ id: 'nope', quantity: 1 },
				],
			},
		});

		const listed = await rpc(client, token, 'tools/call', {
			name: 'list_ingredients',
			arguments: {},
		});

		assert.equal(errorText(consumed), 'Ingrédient introuvable (nope)');
		assert.containsSubset(structured(listed), { ingredients: [{ id, quantity: 500 }] });
	});

	test('adds up the consumptions of an ingredient listed twice', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);

		const added = await rpc(client, token, 'tools/call', {
			name: 'add_ingredients',
			arguments: { ingredients: [FLOUR] },
		});

		const id = structured<{ ingredients: { id: string }[] }>(added).ingredients[0].id;

		const consumed = await rpc(client, token, 'tools/call', {
			name: 'consume_ingredients',
			arguments: {
				items: [
					{ id, quantity: 100 },
					{ id, quantity: 150 },
				],
			},
		});

		assert.deepEqual(
			structured<{ ingredients: { quantity: number }[] }>(consumed).ingredients.map((item) => item.quantity),
			[250],
		);
	});

	test('restocks with dated batches and lists what expires soon', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);
		const tomorrow = inDays(1);

		const milk = await rpc(client, token, 'tools/call', {
			name: 'add_ingredients',
			arguments: { ingredients: [{ name: 'Lait', quantity: 1000, unit: 'mL', category: 'dairy', expiresOn: null }] },
		});

		await rpc(client, token, 'tools/call', { name: 'add_ingredients', arguments: { ingredients: [FLOUR] } });
		const id = structured<{ ingredients: { id: string }[] }>(milk).ingredients[0].id;

		const undated = await rpc(client, token, 'tools/call', {
			name: 'add_ingredient_batch',
			arguments: { id, quantity: 2 },
		});

		const restocked = await rpc(client, token, 'tools/call', {
			name: 'add_ingredient_batch',
			arguments: { id, quantity: 2000, container: 'carton', size: 1000, expiresOn: tomorrow },
		});

		const expiring = await rpc(client, token, 'tools/call', {
			name: 'list_ingredients',
			arguments: { expiringWithinDays: 3 },
		});

		assert.equal(
			errorText(undated),
			'Un produit frais demande une date de péremption, ou «\u00A0Sans date\u00A0» (Lait)',
		);
		assert.containsSubset(structured(restocked), {
			ingredient: {
				quantity: 3000,
				batches: [
					{ quantity: 2000, unit: 'mL', container: 'carton', size: 1000, expiresOn: tomorrow, expiryKind: 'use_by' },
				],
			},
		});
		assert.containsSubset(structured(expiring), {
			ingredients: [{ id, expiryStatus: 'soon', expiresOn: tomorrow, daysLeft: 1 }],
		});
		assert.lengthOf(structured<{ ingredients: object[] }>(expiring).ingredients, 1);
	});

	test('updates an ingredient and one of its batches', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);
		const tomorrow = inDays(1);

		const added = await rpc(client, token, 'tools/call', {
			name: 'add_ingredients',
			arguments: { ingredients: [FLOUR] },
		});

		const [{ id, batches }] = structured<{
			ingredients: { id: string; batches: { id: string }[] }[];
		}>(added).ingredients;

		const updated = await rpc(client, token, 'tools/call', {
			name: 'update_ingredient',
			arguments: { id, name: 'Farine T65', lowStockThreshold: 800 },
		});

		const batch = await rpc(client, token, 'tools/call', {
			name: 'update_ingredient_batch',
			arguments: { id, batchId: batches[0].id, quantity: 300, expiresOn: tomorrow },
		});

		const low = await rpc(client, token, 'tools/call', {
			name: 'list_ingredients',
			arguments: { lowStockOnly: true },
		});

		assert.containsSubset(structured(updated), {
			ingredient: { name: 'Farine T65', lowStockThreshold: 800 },
		});
		assert.containsSubset(structured(batch), {
			ingredient: { quantity: 300, batches: [{ quantity: 300, expiresOn: tomorrow }] },
		});
		assert.containsSubset(structured(low), { ingredients: [{ id, isLowStock: true }] });
	});

	test('fills the shopping list and stores what was bought', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);
		await rpc(client, token, 'tools/call', { name: 'add_ingredients', arguments: { ingredients: [FLOUR] } });

		const added = await rpc(client, token, 'tools/call', {
			name: 'add_shopping_items',
			arguments: {
				items: [{ name: 'farine', amount: { quantity: 1000, unit: 'g' } }, { name: 'Poireaux' }, { name: 'Éponges' }],
			},
		});

		const [flour, leeks, sponges] = structured<{ added: { id: string }[] }>(added).added;
		await rpc(client, token, 'tools/call', {
			name: 'update_shopping_item',
			arguments: { id: leeks.id, taken: { quantity: 4, unit: 'piece' } },
		});

		const listed = await rpc(client, token, 'tools/call', {
			name: 'list_shopping_items',
			arguments: {},
		});

		const stored = await rpc(client, token, 'tools/call', {
			name: 'store_purchases',
			arguments: { purchases: [{ id: flour.id }, { id: leeks.id, expiresOn: inDays(0) }] },
		});

		await rpc(client, token, 'tools/call', {
			name: 'remove_shopping_items',
			arguments: { ids: [sponges.id] },
		});

		const emptied = await rpc(client, token, 'tools/call', {
			name: 'list_shopping_items',
			arguments: {},
		});

		assert.containsSubset(structured(added), {
			added: [
				{ name: 'Farine', wanted: { quantity: 1000, unit: 'g' }, taken: null },
				{ name: 'Poireaux', wanted: { quantity: 3 } },
			],
			alreadyListed: [],
		});
		assert.containsSubset(structured(listed), {
			items: [{ name: 'Poireaux', wanted: { quantity: 3 }, taken: { quantity: 4 }, aisle: 'Fruits et légumes' }],
		});
		assert.containsSubset(structured(stored), {
			ingredients: [
				{ name: 'Farine', quantity: 1500 },
				{ name: 'Poireaux', quantity: 4, batches: [{ expiresOn: inDays(0) }] },
			],
		});
		assert.deepEqual(structured(emptied), { items: [] });
	});

	test('adds, reads, replaces and deletes recipes as documents', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);

		const added = await rpc(client, token, 'tools/call', {
			name: 'add_recipe',
			arguments: { recipe: BREAD },
		});

		const id = structured<{ recipe: { id: string } }>(added).recipe.id;

		const replaced = await rpc(client, token, 'tools/call', {
			name: 'update_recipe',
			arguments: { id, recipe: { ...BREAD, title: 'Pain complet' } },
		});

		const read = await rpc(client, token, 'tools/call', { name: 'get_recipe', arguments: { id } });

		const deleted = await rpc(client, token, 'tools/call', {
			name: 'delete_recipe',
			arguments: { id },
		});

		assert.containsSubset(structured(added), {
			recipe: { title: 'Pain maison', baseServings: 2, ingredients: [{ id: 'flour' }] },
		});
		assert.containsSubset(structured(replaced), { recipe: { id, title: 'Pain complet' } });
		assert.containsSubset(structured(read), {
			recipe: {
				title: 'Pain complet',
				steps: [{ id: 'mix' }, { id: 'rest', timerSeconds: 3600 }],
			},
		});
		assert.deepEqual(structured(deleted), { deleted: true });
		const adaRecipes = await storedRecipes(ada);
		assert.lengthOf(adaRecipes, 0);
	});

	test('reports invalid documents and unknown recipes as tool errors', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);

		const duplicate = await rpc(client, token, 'tools/call', {
			name: 'add_recipe',
			arguments: {
				recipe: { ...BREAD, ingredients: [BREAD.ingredients[0], BREAD.ingredients[0]] },
			},
		});

		const incomplete = await rpc(client, token, 'tools/call', {
			name: 'add_recipe',
			arguments: { recipe: { title: 'Pain', steps: [{ id: '', content: 'Cuire' }] } },
		});

		const unknown = await rpc(client, token, 'tools/call', {
			name: 'update_recipe',
			arguments: { id: 'nope', recipe: BREAD },
		});

		assert.equal(errorText(duplicate), 'Recette invalide\u00A0: deux ingrédients ou deux étapes portent le même id');
		assert.include(errorText(incomplete), 'recipe.ingredients: ');
		assert.include(errorText(incomplete), 'recipe.steps.0.id: ');
		assert.equal(errorText(unknown), 'Recette introuvable');
		const adaRecipes = await storedRecipes(ada);
		assert.lengthOf(adaRecipes, 0);
	});

	test('only sees recipes of the token owner', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await addRecipe(bob, BREAD);
		const token = await issueToken(client, ada);

		const listed = await rpc(client, token, 'tools/call', { name: 'list_recipes', arguments: {} });

		assert.deepEqual(structured(listed), { recipes: [] });
	});

	test('asks which household to work on when the user has several', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(ada, bob);
		const token = await issueToken(client, ada);
		const adaHouseholdId = await ownHousehold(ada);
		const adaHousehold = adaHouseholdId.toString();
		const bobHouseholdId = await ownHousehold(bob);
		const bobHousehold = bobHouseholdId.toString();

		const households = await rpc(client, token, 'tools/call', {
			name: 'list_households',
			arguments: {},
		});

		const ambiguous = await rpc(client, token, 'tools/call', {
			name: 'list_ingredients',
			arguments: {},
		});

		await rpc(client, token, 'tools/call', {
			name: 'add_ingredients',
			arguments: { household: bobHousehold, ingredients: [FLOUR] },
		});

		const bobPantry = await rpc(client, token, 'tools/call', {
			name: 'list_ingredients',
			arguments: { household: bobHousehold },
		});

		const adaPantry = await rpc(client, token, 'tools/call', {
			name: 'list_ingredients',
			arguments: { household: adaHousehold },
		});

		assert.deepEqual(
			structured<{ households: { id: string; isOwn: boolean }[] }>(households).households.map(({ id, isOwn }) => ({
				id,
				isOwn,
			})),
			[
				{ id: adaHousehold, isOwn: true },
				{ id: bobHousehold, isOwn: false },
			],
		);
		assert.include(errorText(ambiguous), 'ask in which one to act');
		assert.include(errorText(ambiguous), bobHousehold);
		assert.deepEqual(
			structured<{ ingredients: { name: string }[] }>(bobPantry).ingredients.map((item) => item.name),
			['Farine'],
		);
		assert.isEmpty(structured<{ ingredients: object[] }>(adaPantry).ingredients);
	});

	test('refuses a household the user does not belong to', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const token = await issueToken(client, ada);

		const bobHouseholdId = await ownHousehold(bob);

		const response = await rpc(client, token, 'tools/call', {
			name: 'list_shopping_items',
			arguments: { household: bobHouseholdId.toString() },
		});

		assert.include(errorText(response), 'Unknown household');
	});

	test('keeps the cause of an unexpected failure from the assistant', async ({ client, assert, cleanup }) => {
		const ada = await createUser('ada@example.com');
		const token = await issueToken(client, ada);
		app.container.swap(RecipeLibraryQuery, (resolver) => resolver.make(UnavailableRecipeLibraryQuery));
		cleanup(() => app.container.restore(RecipeLibraryQuery));

		const response = await rpc(client, token, 'tools/call', { name: 'list_recipes', arguments: {} });

		assert.equal(errorText(response), 'Internal server error');
	});
});
