import { BaseCommand, flags } from '@adonisjs/core/ace';
import { DateTime } from 'luxon';
import { today } from '#core/dates';
import { SEED_INGREDIENTS, SEED_RECIPES, SEED_SHOPPING_ITEMS, type SeedBatch } from '#database/seed_data';
import { OwnHouseholdQuery } from '#households/queries/own_household_query';
import { EmailAddress } from '#identity/domain/email_address';
import { UserRepository } from '#identity/repositories/user_repository';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { AddIngredientBatch } from '#inventory/actions/add_ingredient_batch';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import { AddRecipe } from '#recipes/actions/add_recipe';
import { db } from '#shared/services/db';
import type { CommandOptions } from '@adonisjs/core/types/ace';

function expiresOn({ inDays }: SeedBatch, from: string) {
	return inDays === null ? null : DateTime.fromISO(from).plus({ days: inDays }).toISODate();
}

export default class DbSeed extends BaseCommand {
	static commandName = 'db:seed';
	static description = 'Replace the pantry, shopping list and recipes of the own household of a user with sample data';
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
		await db.deleteFrom('ingredients').where('household_id', '=', householdId.toString()).execute();
		await db.deleteFrom('recipes').where('household_id', '=', householdId.toString()).execute();

		const addIngredient = await this.app.container.make(AddIngredient);
		const addBatch = await this.app.container.make(AddIngredientBatch);
		const addShoppingItems = await this.app.container.make(AddShoppingItems);
		const addRecipe = await this.app.container.make(AddRecipe);
		const from = today(user.timeZone);

		for (const { batches, ...ingredient } of SEED_INGREDIENTS) {
			const [first, ...others] = batches;

			const added = await addIngredient.execute(user, {
				...ingredient,
				householdId: householdId.toString(),
				quantity: first?.quantity ?? 250,
				expiresOn: first ? expiresOn(first, from) : null,
			});

			if (!added.ok) {
				throw new Error(`Invalid seed ingredient ${ingredient.name}`);
			}

			if (!first) {
				await db.deleteFrom('ingredient_batches').where('ingredient_id', '=', added.value.id).execute();
			}

			for (const batch of others) {
				const batched = await addBatch.execute(user, {
					householdId: householdId.toString(),
					id: added.value.id,
					quantity: batch.quantity,
					expiresOn: expiresOn(batch, from),
				});

				if (!batched.ok) {
					throw new Error(`Invalid seed batch for ${ingredient.name}`);
				}
			}
		}

		const listed = await addShoppingItems.execute(user, {
			householdId: householdId.toString(),
			items: SEED_SHOPPING_ITEMS,
		});

		if (!listed.ok) {
			throw new Error('Invalid seed shopping list');
		}

		for (const [index, recipe] of SEED_RECIPES.entries()) {
			const added = await addRecipe.execute(user, { householdId: householdId.toString(), recipe });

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
		}

		this.logger.success(
			`${SEED_INGREDIENTS.length} ingredients, ${SEED_SHOPPING_ITEMS.length} shopping items and ${SEED_RECIPES.length} recipes added for ${email.value.toString()}`,
		);
	}
}
