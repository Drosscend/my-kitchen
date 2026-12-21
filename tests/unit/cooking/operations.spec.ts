import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { StartCookingSession } from '#cooking/actions/start_cooking_session';
import { OngoingCookingSessionsQuery } from '#cooking/queries/ongoing_cooking_sessions_query';
import { AddRecipe } from '#recipes/actions/add_recipe';
import { db } from '#shared/services/db';
import { ownHousehold } from '#tests/helpers/households';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';

async function startedSession() {
	const ada = await createUser('ada@example.com');
	const household = await ownHousehold(ada);
	const householdId = household.toString();
	const addRecipe = await app.container.make(AddRecipe);

	const added = await addRecipe.execute(ada, {
		householdId,
		recipe: {
			title: 'Pain',
			ingredients: [],
			steps: [
				{ ref: 'rest', content: 'Laisser lever', timerSeconds: 12 * 3600 },
				{ ref: 'bake', content: 'Cuire', timerSeconds: 1800 },
			],
		},
	});

	const recipeId = valueOf(added).id;
	const start = await app.container.make(StartCookingSession);
	await start.execute(ada, { householdId, recipeId });

	return { household, householdId, recipeId };
}

test.group('Cooking operations', (group) => {
	group.each.setup(() => resetState());

	test('keeps a stranger from starting a recipe or listing the sessions', async ({ assert }) => {
		const { household, householdId, recipeId } = await startedSession();
		const eve = await createUser('eve@example.com');
		const start = await app.container.make(StartCookingSession);
		const ongoing = await app.container.make(OngoingCookingSessionsQuery);

		const refused = await start.execute(eve, { householdId, recipeId });
		const listed = await ongoing.execute(eve, household);

		assert.deepEqual(refused, { ok: false, error: { type: 'recipe_not_found' } });
		assert.isNull(listed);
		const sessions = await db.selectFrom('cooking_sessions').select('code').execute();
		assert.lengthOf(sessions, 1);
	});
});
