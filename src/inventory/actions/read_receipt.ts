import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { today } from '#core/dates';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdLock } from '#households/services/household_lock';
import {
	checkedReceipt,
	MONTHLY_RECEIPTS_PER_ACCOUNT,
	type ReceiptQuotaReachedError,
	type ReceiptReaderUnavailableError,
	type ReceiptUnreadableError,
} from '#inventory/domain/receipt';
import { ReceiptReadingIdentifier } from '#inventory/domain/receipt_reading_identifier';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ReceiptUsageQuery } from '#inventory/queries/receipt_usage_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import { ReceiptReadingRepository } from '#inventory/repositories/receipt_reading_repository';
import { RECEIPT_FILE_TYPES, ReceiptReader } from '#inventory/services/receipt_reader';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type ReadReceiptResult = Result<
	{ id: string },
	HouseholdNotFoundError | ReceiptQuotaReachedError | ReceiptUnreadableError | ReceiptReaderUnavailableError
>;

const MAX_BASE64_LENGTH = 8_000_000;

/**
 * The reading takes its place among those of the account this month, in any household, before the model works, out of any transaction: two receipts sent
 * together cannot both be the last one. A service that does not answer gives the place back.
 */
@inject()
export class ReadReceipt {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		file: vine.object({
			mediaType: vine.enum(RECEIPT_FILE_TYPES),
			data: vine.string().minLength(1).maxLength(MAX_BASE64_LENGTH),
		}),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly shoppingList: ShoppingListQuery,
		private readonly usage: ReceiptUsageQuery,
		private readonly readings: ReceiptReadingRepository,
		private readonly reader: ReceiptReader,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof ReadReceipt.validator>): Promise<ReadReceiptResult> {
		const { householdId, file } = await ReadReceipt.validator.validate(input);
		const products = await this.pantryProducts.execute(actor, householdId);
		const items = await this.shoppingList.execute(actor, householdId);

		if (!products || !items) {
			return err({ type: 'household_not_found' });
		}

		const id = ReceiptReadingIdentifier.generate();

		const hasPlace = await this.transactions.run(async () => {
			await this.household.acquire(householdId);
			const { count, limit } = await this.usage.execute(actor);

			if (count >= limit) {
				return false;
			}

			await this.readings.insert(householdId, actor.getIdentifier(), id);

			return true;
		});

		if (!hasPlace) {
			return err({ type: 'receipt_quota_reached', limit: MONTHLY_RECEIPTS_PER_ACCOUNT });
		}

		const names = new Set([...items, ...products].map(({ name }) => name));
		const raw = await this.reader.read(file, [...names], actor.locale);

		if (!raw.ok) {
			if (raw.error.type === 'receipt_reader_unavailable') {
				await this.readings.delete(id);
			}

			return raw;
		}

		await this.readings.saveContent(id, checkedReceipt(raw.value, products, today(actor.timeZone)));

		return ok({ id: id.toString() });
	}
}
