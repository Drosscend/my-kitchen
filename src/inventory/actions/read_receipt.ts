import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { today } from '#core/dates';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdLock } from '#households/services/household_lock';
import {
	checkedReceipt,
	MONTHLY_RECEIPTS_PER_ACCOUNT,
	type ReceiptAlreadyStoredError,
	type ReceiptQuotaReachedError,
	type ReceiptReaderUnavailableError,
	type ReceiptUnreadableError,
} from '#inventory/domain/receipt';
import { ReceiptReadingIdentifier } from '#inventory/domain/receipt_reading_identifier';
import { KnownShopsQuery } from '#inventory/queries/known_shops_query';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ReceiptUsageQuery } from '#inventory/queries/receipt_usage_query';
import { RememberedLinesQuery } from '#inventory/queries/remembered_lines_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import { ReceiptReadingRepository } from '#inventory/repositories/receipt_reading_repository';
import { ShoppingTripRepository } from '#inventory/repositories/shopping_trip_repository';
import { RECEIPT_FILE_TYPES, ReceiptReader } from '#inventory/services/receipt_reader';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type ReadReceiptResult = Result<
	{ id: string },
	| HouseholdNotFoundError
	| ReceiptQuotaReachedError
	| ReceiptUnreadableError
	| ReceiptReaderUnavailableError
	| ReceiptAlreadyStoredError
>;

/**
 * The 6 MB the upload lets through, a third longer once in base64.
 */
const MAX_BASE64_LENGTH = 8_388_608;

/**
 * The reading takes its place among those of the month before the model works, out of any transaction. The lock is the
 * one of the household: an account that reads in two at once may pass its limit by one.
 */
@inject()
export class ReadReceipt {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		files: vine
			.array(
				vine.object({
					mediaType: vine.enum(RECEIPT_FILE_TYPES),
					data: vine.string().minLength(1).maxLength(MAX_BASE64_LENGTH),
				}),
			)
			.minLength(1),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly shoppingList: ShoppingListQuery,
		private readonly knownShops: KnownShopsQuery,
		private readonly rememberedLines: RememberedLinesQuery,
		private readonly usage: ReceiptUsageQuery,
		private readonly readings: ReceiptReadingRepository,
		private readonly trips: ShoppingTripRepository,
		private readonly reader: ReceiptReader,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof ReadReceipt.validator>): Promise<ReadReceiptResult> {
		const { householdId, files } = await ReadReceipt.validator.validate(input);
		const products = await this.pantryProducts.execute(actor, householdId);
		const items = await this.shoppingList.execute(actor, householdId);

		const shops = await this.knownShops.execute(actor, householdId);
		const remembered = await this.rememberedLines.execute(actor, householdId);

		const isMember = products && items && shops && remembered;

		if (!isMember) {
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

		const names = new Set([...items.filter(({ taken }) => !taken), ...products].map(({ name }) => name));
		const basket = items.flatMap(({ taken, ...item }) => (taken ? { id: item.id, name: item.name, taken } : []));
		const raw = await this.reader.read(files, { products: [...names], basket, shops }, actor.locale);

		if (!raw.ok) {
			if (raw.error.type === 'receipt_reader_unavailable') {
				await this.readings.delete(id);
			}

			return raw;
		}

		const receipt = checkedReceipt(raw.value, { products, basket, remembered }, today(actor.timeZone));
		const { shop, boughtOn, total } = receipt;

		const isStored = await this.trips.isRecorded(householdId, { shop, boughtOn, total });

		if (isStored) {
			return err({ type: 'receipt_already_stored' });
		}

		await this.readings.saveContent(id, receipt);

		return ok({ id: id.toString() });
	}
}
