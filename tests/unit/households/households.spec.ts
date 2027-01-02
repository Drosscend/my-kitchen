import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { StartCookingSession } from '#cooking/actions/start_cooking_session';
import { CreateHousehold } from '#households/actions/create_household';
import { RenameHousehold } from '#households/actions/rename_household';
import { HouseholdRepository } from '#households/repositories/household_repository';
import { DeleteAccount } from '#identity/actions/delete_account';
import { RegisterUser } from '#identity/actions/register_user';
import { SignInWithGoogle } from '#identity/actions/sign_in_with_google';
import { UpdateProfile } from '#identity/actions/update_profile';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import { UpdateExpiryWarnings } from '#inventory/actions/update_expiry_warnings';
import { db } from '#shared/services/db';
import { TransactionManager } from '#shared/services/transaction_manager';
import { joinHousehold, ownHousehold } from '#tests/helpers/households';
import { addRecipe, BREAD } from '#tests/helpers/recipes';
import { resetState } from '#tests/helpers/state';
import { createGoogleUser, createUser, TEST_PASSWORD } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';

class UnavailableCreateHousehold extends CreateHousehold {
	override execute(): ReturnType<CreateHousehold['execute']> {
		return Promise.reject(new Error('The households are unavailable'));
	}
}

function storedHouseholds() {
	return db
		.selectFrom('households')
		.leftJoin('household_members', 'household_members.household_id', 'households.id')
		.select(['households.name', 'households.creator_id', 'household_members.user_id'])
		.orderBy('households.name')
		.execute();
}

async function deleteAccount(user: User) {
	const deleteAccountAction = await app.container.make(DeleteAccount);
	await deleteAccountAction.execute(user, { password: TEST_PASSWORD });
}

test.group('Households', (group) => {
	group.each.setup(() => resetState());

	test('gives every new account a household of its own', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const grace = await createGoogleUser('grace@example.com');

		const households = await storedHouseholds();
		assert.deepEqual(households, [
			{ name: 'Foyer de Ada', creator_id: grace.id, user_id: grace.id },
			{ name: 'Foyer de Ada Lovelace', creator_id: ada.id, user_id: ada.id },
		]);
	});

	test('renames the own household with its creator, in the language it was named in', async ({ assert }) => {
		const ada = await createUser('ada@example.com', true, { locale: 'en' });
		const bob = await createUser('bob@example.com');
		await joinHousehold(ada, bob);
		const updateProfile = await app.container.make(UpdateProfile);

		await updateProfile.execute(ada, { name: 'Augusta', locale: 'fr', timeZone: 'Europe/Paris' });

		const households = await db.selectFrom('households').select(['name', 'creator_id']).orderBy('name').execute();
		assert.sameDeepMembers(households, [
			{ name: 'Augusta’s household', creator_id: ada.id },
			{ name: 'Foyer de Ada Lovelace', creator_id: bob.id },
		]);
	});

	test('keeps the name given to a household when its creator is renamed', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const household = await ownHousehold(ada);
		const renameHousehold = await app.container.make(RenameHousehold);
		const updateProfile = await app.container.make(UpdateProfile);
		await renameHousehold.execute(ada, { householdId: household.toString(), name: 'Chez nous' });

		await updateProfile.execute(ada, { name: 'Augusta', locale: 'fr', timeZone: 'Europe/Paris' });

		const [stored] = await storedHouseholds();
		assert.equal(stored?.name, 'Chez nous');
	});

	test('names the household of a Google account without a name after its address', async ({ assert }) => {
		const signInWithGoogle = await app.container.make(SignInWithGoogle);

		await signInWithGoogle.execute({
			googleId: 'google-kevin',
			email: 'kevin.veronesi@example.com',
			isEmailVerified: true,
			name: null,
		});

		const households = await storedHouseholds();
		assert.deepEqual(
			households.map((household) => household.name),
			['Foyer de Kevin'],
		);
	});

	test('opens no household for an address already taken', async ({ assert }) => {
		await createUser('ada@example.com');
		const registerUser = await app.container.make(RegisterUser);

		const taken = await registerUser.execute({
			name: 'Ada',
			email: 'ADA@example.com',
			password: TEST_PASSWORD,
			passwordConfirmation: TEST_PASSWORD,
		});

		assert.deepEqual(taken, { ok: false, error: { type: 'email_already_taken' } });
		const households = await storedHouseholds();
		assert.lengthOf(households, 1);
	});

	test('keeps no account whose household could not be opened', async ({ assert, cleanup }) => {
		app.container.swap(CreateHousehold, async (resolver) => {
			const households = await resolver.make(HouseholdRepository);
			const transactions = await resolver.make(TransactionManager);

			return new UnavailableCreateHousehold(households, transactions);
		});
		cleanup(() => app.container.restore(CreateHousehold));

		await assert.rejects(() => createUser('ada@example.com'), 'The households are unavailable');

		const users = await db.selectFrom('users').select('id').execute();
		assert.lengthOf(users, 0);
	});

	test('deletes the households a deleted account leaves empty, never one with members', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');

		await joinHousehold(bob, ada);

		await deleteAccount(ada);

		const households = await storedHouseholds();
		assert.sameDeepMembers(households, [
			{ name: 'Foyer de Ada Lovelace', creator_id: null, user_id: bob.id },
			{ name: 'Foyer de Ada Lovelace', creator_id: bob.id, user_id: bob.id },
		]);

		await deleteAccount(bob);

		const remaining = await storedHouseholds();
		assert.lengthOf(remaining, 0);
	});

	test('keeps the kitchen of a household while it has members', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const bread = await addRecipe(ada, BREAD);
		await addRecipe(bob, { ...BREAD, title: 'Brioche' });
		const startCookingSession = await app.container.make(StartCookingSession);
		const adaHousehold = await ownHousehold(ada);
		const householdId = adaHousehold.toString();
		await startCookingSession.execute(ada, { householdId, recipeId: bread.id, deviceId: 'this-device' });
		const addShoppingItems = await app.container.make(AddShoppingItems);
		await addShoppingItems.execute(ada, { householdId, items: [{ name: 'Lait' }] });
		const updateExpiryWarnings = await app.container.make(UpdateExpiryWarnings);
		await updateExpiryWarnings.execute(ada, {
			householdId,
			warnings: [{ category: 'dairy', perishable: 5, shelfStable: null }],
		});

		await joinHousehold(bob, ada);
		const titles = () => db.selectFrom('recipes').select('title').orderBy('title').execute();

		const kitchen = async () => {
			const recipes = await titles();

			return {
				recipes: recipes.map(({ title }) => title),
				shoppingItems: await db.selectFrom('shopping_items').select('name').execute(),
				expiryWarnings: await db.selectFrom('expiry_warnings').select('perishable_days').execute(),
				cookingSessions: await db.selectFrom('cooking_sessions').select('started_by_id').execute(),
			};
		};

		await deleteAccount(ada);

		const afterAda = await kitchen();
		assert.deepEqual(afterAda, {
			recipes: ['Brioche', 'Pain maison'],
			shoppingItems: [{ name: 'Lait' }],
			expiryWarnings: [{ perishable_days: 5 }],
			cookingSessions: [{ started_by_id: null }],
		});

		await deleteAccount(bob);

		const afterBob = await kitchen();
		assert.deepEqual(afterBob, {
			recipes: [],
			shoppingItems: [],
			expiryWarnings: [],
			cookingSessions: [],
		});
	});
});
