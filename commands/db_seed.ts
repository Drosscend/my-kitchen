import { BaseCommand, flags } from '@adonisjs/core/ace';
import { DateTime } from 'luxon';
import { today } from '#core/dates';
import { SEED_INGREDIENTS, SEED_RECIPES, SEED_SHOPPING_ITEMS, type SeedBatch } from '#database/seed_data';
import { seedReceipts } from '#database/seed_receipts';
import { OwnHouseholdQuery } from '#households/queries/own_household_query';
import { EmailAddress } from '#identity/domain/email_address';
import { UserRepository } from '#identity/repositories/user_repository';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { AddIngredientBatch } from '#inventory/actions/add_ingredient_batch';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import { StoreReceipt } from '#inventory/actions/store_receipt';
import { UpdateShoppingItem } from '#inventory/actions/update_shopping_item';
import { AddRecipe } from '#recipes/actions/add_recipe';
import { PlanRecipe } from '#recipes/actions/plan_recipe';
import { db } from '#shared/services/db';
import type { User } from '#identity/domain/user';
import type { CommandOptions } from '@adonisjs/core/types/ace';

function expiresOn({ inDays }: SeedBatch, from: string) {
	return inDays === null ? null : DateTime.fromISO(from).plus({ days: inDays }).toISODate();
}

export default class DbSeed extends BaseCommand {
	static commandName = 'db:seed';
	static description =
		'Replace the pantry, shopping list, shopping trips and recipes of the own household of a user with sample data';
	static options: CommandOptions = { startApp: true };

	@flags.string({ description: 'Email of the user to fill' })
	declare email?: string;

	async run() {
		if (this.app.inProduction) {
			this.logger.error('The db:seed command is disabled in production');
			this.exitCode = 1;

			return;
		}

		const enteredEmail = this.email ?? (await this.prompt.ask<string>('Which user email should be filled?'));
		const email = EmailAddress.create(enteredEmail);

		if (!email.ok) {
			this.logger.error('The email address is invalid');
			this.exitCode = 1;

			return;
		}

		const users = await this.app.container.make(UserRepository);
		const user = await users.findUserByEmail(email.value);

		if (!user) {
			this.logger.error('No user for this email, create it first with node ace create:user');
			this.exitCode = 1;

			return;
		}

		const ownHousehold = await this.app.container.make(OwnHouseholdQuery);
		const householdId = await ownHousehold.execute(user.getIdentifier());
		await db.deleteFrom('shopping_items').where('household_id', '=', householdId.toString()).execute();
		await db.deleteFrom('shopping_trips').where('household_id', '=', householdId.toString()).execute();
		await db.deleteFrom('ingredients').where('household_id', '=', householdId.toString()).execute();
		await db.deleteFrom('recipes').where('household_id', '=', householdId.toString()).execute();

		const ingredientIds = await this.#fillPantry(user, householdId.toString());
		const tripCount = await this.#storeReceipts(user, householdId.toString(), ingredientIds);
		await this.#fillShoppingList(user, householdId.toString());
		await this.#addRecipes(user, householdId.toString());

		this.logger.success(
			`${SEED_INGREDIENTS.length} ingredients, ${tripCount} shopping trips, ${SEED_SHOPPING_ITEMS.length} shopping items and ${SEED_RECIPES.length} recipes added for ${email.value.toString()}`,
		);
	}

	async #fillPantry(user: User, householdId: string) {
		const addIngredient = await this.app.container.make(AddIngredient);
		const addBatch = await this.app.container.make(AddIngredientBatch);
		const from = today(user.timeZone);
		const ingredientIds = new Map<string, string>();

		for (const { batches, pack, ...ingredient } of SEED_INGREDIENTS) {
			const [first, ...others] = batches;

			const added = await addIngredient.execute(user, {
				...ingredient,
				...pack,
				householdId,
				quantity: first?.quantity ?? 250,
				expiresOn: first ? expiresOn(first, from) : null,
			});

			if (!added.ok) {
				throw new Error(`Invalid seed ingredient ${ingredient.name}`);
			}

			ingredientIds.set(ingredient.name, added.value.id);

			if (!first) {
				await db.deleteFrom('ingredient_batches').where('ingredient_id', '=', added.value.id).execute();
			}

			for (const batch of others) {
				const batched = await addBatch.execute(user, {
					householdId,
					id: added.value.id,
					...pack,
					quantity: batch.quantity,
					expiresOn: expiresOn(batch, from),
				});

				if (!batched.ok) {
					throw new Error(`Invalid seed batch for ${ingredient.name}`);
				}
			}
		}

		return ingredientIds;
	}

	async #storeReceipts(user: User, householdId: string, ingredientIds: Map<string, string>) {
		const storeReceipt = await this.app.container.make(StoreReceipt);
		const receipts = seedReceipts(today(user.timeZone));

		for (const receipt of receipts) {
			const stored = await storeReceipt.execute(user, {
				...receipt,
				householdId,
				lines: receipt.lines.map((line) => ({ ...line, productId: ingredientIds.get(line.name) })),
			});

			if (!stored.ok) {
				throw new Error(`Invalid seed receipt of ${receipt.boughtOn}: ${stored.error.type}`);
			}
		}

		return receipts.length;
	}

	async #fillShoppingList(user: User, householdId: string) {
		const addShoppingItems = await this.app.container.make(AddShoppingItems);
		const updateShoppingItem = await this.app.container.make(UpdateShoppingItem);
		const listed = await addShoppingItems.execute(user, { householdId, items: SEED_SHOPPING_ITEMS });

		if (!listed.ok) {
			throw new Error('Invalid seed shopping list');
		}

		for (const { name, taken } of SEED_SHOPPING_ITEMS) {
			const item = listed.value.added.find((candidate) => candidate.name === name);

			if (item && taken) {
				const updated = await updateShoppingItem.execute(user, { householdId, id: item.id, taken });

				if (!updated.ok) {
					throw new Error(`Invalid seed basket for ${name}`);
				}
			}
		}
	}

	async #addRecipes(user: User, householdId: string) {
		const addRecipe = await this.app.container.make(AddRecipe);
		const planRecipe = await this.app.container.make(PlanRecipe);

		for (const [index, { isPlanned, ...recipe }] of SEED_RECIPES.entries()) {
			const added = await addRecipe.execute(user, { householdId, recipe });

			if (!added.ok) {
				throw new Error(`Invalid seed recipe ${recipe.title}`);
			}

			const createdAt = DateTime.now().minus({ days: index * 5 });
			await db
				.updateTable('recipes')
				.set({
					created_at: createdAt.toJSDate(),
					updated_at: createdAt.plus({ days: index % 3 }).toJSDate(),
				})
				.where('id', '=', added.value.id)
				.execute();

			if (isPlanned) {
				await planRecipe.execute(user, { householdId, recipeId: added.value.id, isPlanned });
			}
		}
	}
}
