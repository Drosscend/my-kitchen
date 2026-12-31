import app from '@adonisjs/core/services/app';
import { ReceiptReadingIdentifier } from '#inventory/domain/receipt_reading_identifier';
import { ReceiptReadingRepository } from '#inventory/repositories/receipt_reading_repository';
import { ReceiptReader } from '#inventory/services/receipt_reader';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { RawReceipt } from '#inventory/domain/receipt_schema';

export const CHICKEN_LINE: RawReceipt['lines'][number] = {
	text: 'PLT FERMIER 1KG',
	product: 'Poulet',
	basketItem: null,
	name: 'Poulet',
	isSure: true,
	isFood: true,
	category: 'meat',
	state: 'fresh',
	quantity: 1000,
	unit: 'g',
	container: 'packet',
	size: 1000,
	price: 899,
};

export const RECEIPT: RawReceipt = {
	isReceipt: true,
	shop: 'Lidl',
	town: 'Auch',
	boughtOn: '2026-12-17',
	total: 899,
	lines: [CHICKEN_LINE],
};

/**
 * A receipt already read, waiting for a member to check it.
 */
export async function addReading(user: User, householdId: HouseholdIdentifier) {
	const readings = await app.container.make(ReceiptReadingRepository);
	const id = ReceiptReadingIdentifier.generate();
	await readings.insert(householdId, user.getIdentifier(), id);
	await readings.saveContent(id, {
		shop: { name: 'Lidl', town: null },
		boughtOn: '2026-12-17',
		total: null,
		lines: [],
	});

	return id.toString();
}

type Answer = Awaited<ReturnType<ReceiptReader['read']>>;

/**
 * No test calls the model: it answers what it is told.
 */
export function fakeReceiptReader(answer: Answer) {
	class FakeReceiptReader extends ReceiptReader {
		files: Parameters<ReceiptReader['read']>[0] = [];
		known: Parameters<ReceiptReader['read']>[1] = { products: [], basket: [], shops: [] };

		override async read(...[files, known]: Parameters<ReceiptReader['read']>) {
			this.files = files;
			this.known = known;

			return answer;
		}
	}

	const reader = new FakeReceiptReader();
	app.container.swap(ReceiptReader, () => reader);

	return reader;
}

export function restoreReceiptReader() {
	app.container.restore(ReceiptReader);
}
