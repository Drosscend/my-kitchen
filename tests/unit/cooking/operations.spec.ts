import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { StartCookingSession } from '#cooking/actions/start_cooking_session';
import { UpdateCookingSession } from '#cooking/actions/update_cooking_session';
import { CookingSessionQuery } from '#cooking/queries/cooking_session_query';
import { OngoingCookingSessionsQuery } from '#cooking/queries/ongoing_cooking_sessions_query';
import { AddRecipe } from '#recipes/actions/add_recipe';
import { db } from '#shared/services/db';
import { ownHousehold } from '#tests/helpers/households';
import { overlap } from '#tests/helpers/overlap';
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
	const started = await start.execute(ada, { householdId, recipeId });

	return { household, householdId, recipeId, code: valueOf(started) };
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

	test('keeps the timers two devices start at the same time', async ({ assert }) => {
		const { code } = await startedSession();
		const update = await app.container.make(UpdateCookingSession);
		const read = await app.container.make(CookingSessionQuery);
		const rest = { total: 12 * 3600, startedAt: Date.now() };
		const bake = { total: 1800, startedAt: Date.now() };

		await overlap(
			() => update.execute({ code, activeTimers: { rest } }),
			() => update.execute({ code, activeTimers: { bake } }),
		);

		const session = await read.execute({ code });
		assert.deepEqual(session?.state.activeTimers, { rest, bake });
	});

	test('stamps a change once the previous one is committed', async ({ assert }) => {
		const { code } = await startedSession();
		const update = await app.container.make(UpdateCookingSession);
		let committedAfter = 0;

		const second = await overlap(
			async () => {
				await update.execute({ code, currentStepIndex: 0 });
				committedAfter = Date.now() + 100;
			},
			() => update.execute({ code, currentStepIndex: 1 }),
		);

		assert.isAbove(valueOf(second).updatedAt.getTime(), committedAfter);
	});

	test('outlives its longest running timer', async ({ assert }) => {
		const { code } = await startedSession();
		const update = await app.container.make(UpdateCookingSession);
		const startedAt = Date.now();
		await update.execute({ code, activeTimers: { rest: { total: 12 * 3600, startedAt } } });
		await update.execute({ code, currentStepIndex: 1 });

		const { expires_at: expiresAt } = await db
			.selectFrom('cooking_sessions')
			.select('expires_at')
			.where('code', '=', code)
			.executeTakeFirstOrThrow();

		assert.isAbove(expiresAt.getTime(), startedAt + 12 * 3600 * 1000);
	});
});
