import logger from '@adonisjs/core/services/logger';
import Anthropic from '@anthropic-ai/sdk';
import { err, ok, type Result } from '#core/result';
import { CATEGORY_GUIDE } from '#inventory/domain/catalog';
import { rawReceiptValidator } from '#inventory/domain/receipt_schema';
import env from '#start/env';
import type { Locale } from '#core/domain/locale';
import type { Amount } from '#inventory/domain/amount';
import type { ReceiptReaderUnavailableError, ReceiptUnreadableError } from '#inventory/domain/receipt';
import type { RawReceipt } from '#inventory/domain/receipt_schema';
import type { Shop } from '#inventory/domain/shop';

export const RECEIPT_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'] as const;

export interface ReceiptFile {
	mediaType: (typeof RECEIPT_FILE_TYPES)[number];
	/**
	 * In base64.
	 */
	data: string;
}

const LANGUAGES: Record<Locale, string> = {
	'fr': 'French',
	'en': 'English',
	'de': 'German',
	'es': 'Spanish',
	'pt-BR': 'Brazilian Portuguese',
	'it': 'Italian',
	'pl': 'Polish',
	'nl': 'Dutch',
};

const INSTRUCTIONS = `You read a shop receipt, photographed, captured from the screen of a phone or received as a file, for the inventory of a kitchen. A person checks your reading before it is saved, so an honest doubt is worth more than a guess.

Several pictures are the pieces of one receipt, from top to bottom. The same product at the end of one and at the start of the next was bought twice, as it is twice in a row within a picture. Only when several different lines come again in the same order do the pictures overlap: count those lines once.

Give one line per product bought, in the order of the receipt:
- text: the product as printed, without its price nor the tax rate or tax code in the column before it: "6 *1KG FARINE T55" is "1KG FARINE T55".
- product: the known product it is, copied exactly from the list you are given. A brand, a size or a quality does not make another product: "PLT FERMIER FILET" is "Poulet". Another flavour, variety or cut does: vanilla yogurt is not plain yogurt, basmati is not long grain rice, bacon is not diced bacon. Null when none of them is.
- basketItem: the item of the basket this line is, copied exactly from the list you are given. The basket holds what was taken in the shop, in the words of the household, which are not those of the shop: "Râpé" is "EMMENTAL 3X70G", and "Yaourts aux fruits" is "BRASSE MIX FRUITS X16". Compare the amounts too: they tell which item a line is, or that it is none. Null when the line is another product, such as provençal sauce for tomato sauce, or when several items could be it: a person then chooses.
- name: what it is, in the language asked, as a person would write it on a shopping list: no abbreviation, no brand, no size, but the flavour, the variety or the cut that tells it apart.
- isSure: false when a person could not tell from the printed text what the product is. An abbreviation with one likely meaning, such as "PIZZA BBQ POULET C", is no doubt.
- isFood: false for what nobody eats or drinks, such as cleaning, hygiene, medicine, stationery, pet or kitchen supplies, bags and deposits. The tax of the line helps when it is printed: in France 5.5% marks food, so "ALLUMETTES" at 5.5% are bacon matchsticks, not matches.
- category: where the product is filed. ${CATEGORY_GUIDE}
- state: frozen when the receipt says so or the product is only sold frozen, fresh for what is kept in a fridge or spoils within days, dry otherwise.
- quantity, unit, container, size: all that was bought on the line. "SAUCE 420G" twice is quantity 840, unit g, container jar, size 420. Milk "6X1L" is quantity 6000, unit mL, container carton, size 1000. Toilet paper, kitchen paper, foil and the like come in rolls, counted one by one: "PAPIER TOIL X12" is quantity 12, unit piece, container roll, size null. A packaged product always has a container; what is sold loose by weight has neither container nor size. When no weight or volume is printed, count pieces: 12 eggs are quantity 12, unit piece, container null, size null.
- price: what was paid for the whole line, after its discounts. A discount, a voucher or a loyalty reduction is taken off the product it follows, and never makes a line.

Totals, payments, taxes, loyalty points and messages are not products. Every amount of money is in cents: 3,80 is 380. Then add up your prices: when the sum is not the total printed, look for the line you missed, read twice or misread.

shop is the name of the chain as people write it, such as "Carrefour", "Lidl" or "Super U", without the town: a receipt headed "MARKET GIMONT" is from "Carrefour Market". town tells this shop from the others of its chain: the town, or the district when it is printed with it, without street or postcode, such as "Gimont" or "Toulouse Purpan". When the receipt comes from one of the known shops, copy its name and its town exactly. boughtOn is the day printed, as yyyy-MM-dd. Give null for what cannot be read. When it shows no receipt, isReceipt is false and lines is empty.`;

type JsonSchema = ReturnType<typeof rawReceiptValidator.toJSONSchema>;

/**
 * Vine leaves a nullable field out of those required: the model would skip it instead of saying null.
 */
function withEveryFieldRequired(schema: JsonSchema): JsonSchema {
	return { ...schema, required: Object.keys(schema.properties ?? {}) };
}

function receiptSchema() {
	const schema = rawReceiptValidator.toJSONSchema();
	// SAFETY: `lines` is an array of objects in the validator above.
	const lines = schema.properties?.lines as JsonSchema;

	return withEveryFieldRequired({
		...schema,
		properties: { ...schema.properties, lines: { ...lines, items: withEveryFieldRequired(lines.items) } },
	});
}

const RECEIPT_FORMAT: Anthropic.JSONOutputFormat = { type: 'json_schema', schema: { ...receiptSchema() } };

function contentOf({ mediaType, data }: ReceiptFile): Anthropic.ContentBlockParam {
	return mediaType === 'application/pdf'
		? { type: 'document', source: { type: 'base64', media_type: mediaType, data } }
		: { type: 'image', source: { type: 'base64', media_type: mediaType, data } };
}

/**
 * No prompt cache: receipts come one at a time, further apart than a cache lives, and writing one costs more.
 */
export class ReceiptReader {
	static isConfigured() {
		return Boolean(env.get('ANTHROPIC_API_KEY')?.release());
	}

	async read(
		files: ReceiptFile[],
		known: { products: string[]; basket: { name: string; taken: Amount }[]; shops: Shop[] },
		locale: Locale,
	): Promise<Result<RawReceipt, ReceiptUnreadableError | ReceiptReaderUnavailableError>> {
		const client = new Anthropic({ apiKey: env.get('ANTHROPIC_API_KEY')?.release(), timeout: 180_000, maxRetries: 1 });

		try {
			const response = await client.messages.create({
				model: 'claude-haiku-5-5',
				max_tokens: 40_000,
				system: INSTRUCTIONS,
				// At low effort, products of a long receipt that come several times in a row get lost.
				output_config: { effort: files.length > 1 ? 'medium' : 'low', format: RECEIPT_FORMAT },
				messages: [
					{
						role: 'user',
						content: [
							...files.map(contentOf),
							{
								type: 'text',
								text: `Language of the names: ${LANGUAGES[locale]}\n\nKnown shops, as name | town:\n${known.shops.map(({ name, town }) => `${name} | ${town ?? 'unknown'}`).join('\n')}\n\nBasket, as name | amount:\n${known.basket.map(({ name, taken }) => `${name} | ${taken.quantity} ${taken.unit}${taken.size ? ` in ${taken.container} of ${taken.size}` : ''}`).join('\n')}\n\nKnown products:\n${known.products.join('\n')}`,
							},
						],
					},
				],
			});

			logger.info({ usage: response.usage, stopReason: response.stop_reason }, 'receipt read');

			const answer = response.content.findLast((block) => block.type === 'text');

			if (response.stop_reason !== 'end_turn' || !answer) {
				return err({ type: 'receipt_unreadable' });
			}

			const [invalid, raw] = await rawReceiptValidator.tryValidate(JSON.parse(answer.text));

			return !invalid && raw.isReceipt && raw.lines.length > 0 ? ok(raw) : err({ type: 'receipt_unreadable' });
		} catch (error) {
			if (!(error instanceof Anthropic.AnthropicError)) {
				throw error;
			}

			logger.error({ err: error }, 'receipt not read');

			return err({ type: 'receipt_reader_unavailable' });
		}
	}
}
