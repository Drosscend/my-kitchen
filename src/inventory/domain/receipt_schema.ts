import vine from '@vinejs/vine';
import {
	CONTAINER_VALUES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import type { Infer } from '@vinejs/vine/types';

/**
 * What the model says of a photo, before anything is checked. Money is in cents.
 */
export const rawReceiptValidator = vine.create({
	isReceipt: vine.boolean({ strict: true }),
	shop: vine.string().nullable(),
	town: vine.string().nullable(),
	boughtOn: vine.string().nullable(),
	total: vine.number().withoutDecimals().nullable(),
	lines: vine.array(
		vine.object({
			text: vine.string(),
			product: vine.string().nullable(),
			basketItem: vine.string().nullable(),
			name: vine.string(),
			isSure: vine.boolean({ strict: true }),
			isFood: vine.boolean({ strict: true }),
			category: vine.enum(INGREDIENT_CATEGORY_VALUES),
			state: vine.enum(INGREDIENT_STATE_VALUES),
			quantity: vine.number(),
			unit: vine.enum(INGREDIENT_UNIT_VALUES),
			container: vine.enum(CONTAINER_VALUES).nullable(),
			size: vine.number().nullable(),
			price: vine.number().withoutDecimals(),
		}),
	),
});

export type RawReceipt = Infer<typeof rawReceiptValidator>;
