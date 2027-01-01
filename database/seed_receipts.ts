import { createHash } from 'node:crypto';
import { DateTime } from 'luxon';
import { defaultState, type IngredientCategory, type IngredientState } from '#inventory/domain/catalog';
import type { StoreReceipt } from '#inventory/actions/store_receipt';
import type { AmountInput } from '#inventory/domain/amount';
import type { InferInput } from '@vinejs/vine/types';

const WEEKS = 113;

/**
 * The shops and their brands are invented. Two of them are of one chain, which prints the same text at other prices.
 */
const SHOPS = {
	valorel: { name: 'Valorel', town: 'Saint-Orvain', priceFactor: 1, daysBeforeSaturday: 0 },
	ecobrio: { name: 'Ecobrio', town: 'Saint-Orvain', priceFactor: 0.9, daysBeforeSaturday: 3 },
	valorelCenter: { name: 'Valorel', town: 'Montbrel', priceFactor: 1.12, daysBeforeSaturday: 1 },
};

const SHOP_ROTATION = [SHOPS.valorel, SHOPS.ecobrio, SHOPS.valorel, SHOPS.ecobrio, SHOPS.valorelCenter];

interface SeedPurchase {
	name: string;
	category: IngredientCategory;
	state?: IngredientState;
	/**
	 * As Valorel then Ecobrio print it.
	 */
	texts: [valorel: string, ecobrio: string];
	amount: AmountInput;
	isWeighed?: boolean;
	/**
	 * What the amount costs today at Valorel in Saint-Orvain.
	 */
	cents: number;
	/**
	 * Never a multiple of five, or the rotation would always bring the product back to the same shop.
	 */
	everyWeeks: number;
	soldMonths?: number[];
	cheapMonths?: number[];
	yearlyRise?: number;
	jump?: { weeksAgo: number; percent: number };
}

const SEED_PURCHASES: SeedPurchase[] = [
	{
		name: 'Carottes',
		category: 'vegetables',
		texts: ['CAROTTE VRAC', 'CAROTTES FRANCE'],
		amount: { quantity: 1000, unit: 'g' },
		isWeighed: true,
		cents: 159,
		everyWeeks: 3,
		cheapMonths: [9, 10, 11],
	},
	{
		name: 'Pommes de terre',
		category: 'vegetables',
		texts: ['PDT CONSO FILET 2,5KG', 'POMMES DE TERRE 2.5KG'],
		amount: { quantity: 2500, unit: 'g' },
		cents: 379,
		everyWeeks: 4,
		cheapMonths: [8, 9, 10],
	},
	{
		name: 'Oignons jaunes',
		category: 'vegetables',
		texts: ['OIGNON JAUNE FILET', 'OIGNONS JAUNES 1KG'],
		amount: { quantity: 1000, unit: 'g' },
		cents: 189,
		everyWeeks: 4,
	},
	{
		name: 'Tomates',
		category: 'vegetables',
		texts: ['TOMATE GRAPPE VRAC', 'TOMATES GRAPPE'],
		amount: { quantity: 750, unit: 'g' },
		isWeighed: true,
		cents: 285,
		everyWeeks: 2,
		cheapMonths: [6, 7, 8, 9],
	},
	{
		name: 'Courgettes',
		category: 'vegetables',
		texts: ['COURGETTE VRAC', 'COURGETTES'],
		amount: { quantity: 600, unit: 'g' },
		isWeighed: true,
		cents: 192,
		everyWeeks: 2,
		cheapMonths: [6, 7, 8, 9],
	},
	{
		name: 'Poireaux',
		category: 'vegetables',
		texts: ['POIREAU BOTTE', 'POIREAUX'],
		amount: { quantity: 700, unit: 'g' },
		isWeighed: true,
		cents: 224,
		everyWeeks: 3,
		soldMonths: [9, 10, 11, 12, 1, 2, 3, 4],
		cheapMonths: [10, 11, 12],
	},
	{
		name: 'Salade batavia',
		category: 'vegetables',
		texts: ['BATAVIA PIECE', 'SALADE BATAVIA'],
		amount: { quantity: 300, unit: 'g' },
		cents: 119,
		everyWeeks: 3,
	},
	{
		name: 'Champignons de Paris',
		category: 'vegetables',
		texts: ['CHAMP PARIS BQ 250G', 'CHAMPIGNONS BLANCS 250G'],
		amount: { quantity: 250, unit: 'g' },
		cents: 149,
		everyWeeks: 4,
	},
	{
		name: 'Pommes',
		category: 'fruits',
		texts: ['POMME GALA VRAC', 'POMMES GALA'],
		amount: { quantity: 1500, unit: 'g' },
		isWeighed: true,
		cents: 345,
		everyWeeks: 2,
		cheapMonths: [9, 10, 11],
	},
	{
		name: 'Bananes',
		category: 'fruits',
		texts: ['BANANE CAVENDISH VRAC', 'BANANES'],
		amount: { quantity: 900, unit: 'g' },
		isWeighed: true,
		cents: 171,
		everyWeeks: 2,
	},
	{
		name: 'Clémentines',
		category: 'fruits',
		texts: ['CLEMENTINE FEUILLE', 'CLEMENTINES'],
		amount: { quantity: 1000, unit: 'g' },
		isWeighed: true,
		cents: 299,
		everyWeeks: 2,
		soldMonths: [11, 12, 1, 2],
	},
	{
		name: 'Fraises',
		category: 'fruits',
		texts: ['FRAISE GARIGUETTE 250G', 'FRAISES 250G'],
		amount: { quantity: 250, unit: 'g' },
		cents: 329,
		everyWeeks: 2,
		soldMonths: [4, 5, 6, 7],
		cheapMonths: [5, 6],
	},
	{
		name: 'Citrons jaunes',
		category: 'fruits',
		texts: ['CITRON JAUNE FILET', 'CITRONS 500G'],
		amount: { quantity: 500, unit: 'g' },
		cents: 169,
		everyWeeks: 4,
	},
	{
		name: 'Blancs de poulet',
		category: 'meat',
		texts: ['FILET POULET BLC X4', 'FILETS DE POULET 500G'],
		amount: { quantity: 500, unit: 'g' },
		cents: 649,
		everyWeeks: 2,
		yearlyRise: 5,
	},
	{
		name: 'Bœuf haché',
		category: 'meat',
		state: 'frozen',
		texts: ['STK HACHE 15% SURG X5', 'STEAKS HACHES SURG 500G'],
		amount: { quantity: 500, unit: 'g' },
		cents: 729,
		everyWeeks: 3,
		yearlyRise: 6,
		jump: { weeksAgo: 9, percent: 14 },
	},
	{
		name: 'Lardons fumés',
		category: 'meat',
		texts: ['LARDON FUME 2X100G', 'LARDONS FUMES 200G'],
		amount: { quantity: 200, unit: 'g', container: 'packet', size: 200 },
		cents: 209,
		everyWeeks: 4,
	},
	{
		name: 'Jambon blanc',
		category: 'meat',
		texts: ['JBN SUP DD 4TR', 'JAMBON SUPERIEUR 4T'],
		amount: { quantity: 160, unit: 'g', container: 'packet', size: 160 },
		cents: 289,
		everyWeeks: 2,
	},
	{
		name: 'Pavés de saumon',
		category: 'fish',
		texts: ['PAVE SAUMON ATL X2', 'PAVES DE SAUMON 300G'],
		amount: { quantity: 300, unit: 'g' },
		cents: 799,
		everyWeeks: 4,
	},
	{
		name: 'Thon au naturel',
		category: 'canned',
		texts: ['THON NATUREL 3X140G', 'THON ENTIER NAT 3X140G'],
		amount: { quantity: 420, unit: 'g', container: 'box', size: 140 },
		cents: 459,
		everyWeeks: 7,
	},
	{
		name: 'Tomates pelées',
		category: 'canned',
		texts: ['TOM PELEES 2X400G', 'TOMATES PELEES 2X400G'],
		amount: { quantity: 800, unit: 'g', container: 'box', size: 400 },
		cents: 179,
		everyWeeks: 4,
	},
	{
		name: 'Lait demi-écrémé',
		category: 'dairy',
		texts: ['LAIT 1/2 ECR 2X1L', 'LAIT DEMI ECREME 2X1L'],
		amount: { quantity: 2000, unit: 'mL', container: 'carton', size: 1000 },
		cents: 229,
		everyWeeks: 2,
	},
	{
		name: 'Beurre doux',
		category: 'dairy',
		texts: ['BEURRE DX PLAQ 250G', 'BEURRE DOUX 250G'],
		amount: { quantity: 250, unit: 'g', container: 'packet', size: 250 },
		cents: 289,
		everyWeeks: 2,
		jump: { weeksAgo: 4, percent: 15 },
	},
	{
		name: 'Yaourts nature',
		category: 'dairy',
		texts: ['YRT NATURE X8', 'YAOURTS NATURE 8X125G'],
		amount: { quantity: 1000, unit: 'g', container: 'jar', size: 125 },
		cents: 199,
		everyWeeks: 2,
	},
	{
		name: 'Œufs',
		category: 'dairy',
		texts: ['OEUFS PLEIN AIR X6', '6 OEUFS PLEIN AIR'],
		amount: { quantity: 6, unit: 'piece' },
		cents: 219,
		everyWeeks: 2,
		yearlyRise: 7,
	},
	{
		name: 'Emmental râpé',
		category: 'dairy',
		texts: ['EMMENTAL RAPE 2X200G', 'EMMENTAL RAPE 400G'],
		amount: { quantity: 400, unit: 'g', container: 'packet', size: 200 },
		cents: 379,
		everyWeeks: 3,
	},
	{
		name: 'Comté',
		category: 'dairy',
		texts: ['COMTE AOP 6 MOIS', 'COMTE AOP'],
		amount: { quantity: 300, unit: 'g' },
		isWeighed: true,
		cents: 519,
		everyWeeks: 4,
	},
	{
		name: 'Mozzarella',
		category: 'dairy',
		texts: ['MOZZA BOULE 125G', 'MOZZARELLA 125G'],
		amount: { quantity: 125, unit: 'g', container: 'packet', size: 125 },
		cents: 99,
		everyWeeks: 3,
	},
	{
		name: 'Crème liquide entière',
		category: 'dairy',
		texts: ['CREME LIQ ENT 50CL', 'CREME ENTIERE 50CL'],
		amount: { quantity: 500, unit: 'mL', container: 'carton', size: 500 },
		cents: 249,
		everyWeeks: 4,
	},
	{
		name: 'Pain de mie',
		category: 'bakery',
		texts: ['PDM NATURE 500G', 'PAIN DE MIE 500G'],
		amount: { quantity: 500, unit: 'g', container: 'packet', size: 500 },
		cents: 145,
		everyWeeks: 2,
	},
	{
		name: 'Farine T55',
		category: 'bakery',
		state: 'dry',
		texts: ['FARINE BLE T55 1KG', 'FARINE T55 1KG'],
		amount: { quantity: 1000, unit: 'g', container: 'packet', size: 1000 },
		cents: 95,
		everyWeeks: 8,
	},
	{
		name: 'Pâtes penne',
		category: 'starches',
		texts: ['PENNE RIGATE 500G', 'PENNE 500G'],
		amount: { quantity: 500, unit: 'g', container: 'packet', size: 500 },
		cents: 109,
		everyWeeks: 4,
		yearlyRise: -6,
	},
	{
		name: 'Spaghetti',
		category: 'starches',
		texts: ['SPAGHETTI N5 500G', 'SPAGHETTI 500G'],
		amount: { quantity: 500, unit: 'g', container: 'packet', size: 500 },
		cents: 105,
		everyWeeks: 6,
		yearlyRise: -6,
	},
	{
		name: 'Riz basmati',
		category: 'starches',
		texts: ['RIZ BASMATI 1KG', 'BASMATI 1KG'],
		amount: { quantity: 1000, unit: 'g', container: 'packet', size: 1000 },
		cents: 299,
		everyWeeks: 7,
	},
	{
		name: 'Huile d’olive',
		category: 'condiments',
		texts: ['HLE OLIVE VE 75CL', 'HUILE OLIVE EXTRA 75CL'],
		amount: { quantity: 750, unit: 'mL', container: 'bottle', size: 750 },
		cents: 699,
		everyWeeks: 8,
		yearlyRise: -14,
	},
	{
		name: 'Chocolat noir 70 %',
		category: 'sweets',
		texts: ['CHOC NOIR 70% 2X100G', 'CHOCOLAT NOIR 70 200G'],
		amount: { quantity: 200, unit: 'g', container: 'packet', size: 100 },
		cents: 359,
		everyWeeks: 4,
		yearlyRise: 16,
	},
	{
		name: 'Café moulu',
		category: 'drinks',
		texts: ['CAFE MLU ARABICA 250G', 'CAFE MOULU 250G'],
		amount: { quantity: 250, unit: 'g', container: 'packet', size: 250 },
		cents: 449,
		everyWeeks: 3,
		yearlyRise: 15,
	},
	{
		name: 'Jus d’orange',
		category: 'drinks',
		state: 'fresh',
		texts: ['PJ ORANGE SS PULPE 1L', 'PUR JUS ORANGE 1L'],
		amount: { quantity: 1000, unit: 'mL', container: 'carton', size: 1000 },
		cents: 269,
		everyWeeks: 3,
	},
	{
		name: 'Papier toilette',
		category: 'household',
		texts: ['PAPIER TOIL 3PLIS X12', 'PAPIER HYGIENIQUE X12'],
		amount: { quantity: 1, unit: 'piece', container: 'packet' },
		cents: 549,
		everyWeeks: 6,
	},
	{
		name: 'Lessive liquide',
		category: 'household',
		texts: ['LESSIVE LIQ 40D', 'LESSIVE LIQUIDE 40 LAV'],
		amount: { quantity: 1, unit: 'piece', container: 'bottle' },
		cents: 899,
		everyWeeks: 9,
	},
	{
		name: 'Éponges',
		category: 'household',
		texts: ['EPONGE GRATTANTE X4', 'EPONGES X4'],
		amount: { quantity: 1, unit: 'piece', container: 'packet' },
		cents: 189,
		everyWeeks: 7,
	},
	{
		name: 'Dentifrice',
		category: 'household',
		texts: ['DENTIF MENTHE 75ML', 'DENTIFRICE 75ML'],
		amount: { quantity: 1, unit: 'piece', container: 'box' },
		cents: 215,
		everyWeeks: 8,
	},
];

/**
 * Between 0 and 1, and the same from one seed to the next.
 */
function drawOf(key: string) {
	return createHash('sha256').update(key).digest().readUInt32BE() / 2 ** 32;
}

function priceFactorOf(purchase: SeedPurchase, shop: (typeof SHOP_ROTATION)[number], month: number, weeksAgo: number) {
	const { name, category, cheapMonths, yearlyRise = 3, jump } = purchase;
	const isMarketPrice = category === 'vegetables' || category === 'fruits';
	const habitOfShop = 0.92 + drawOf(`${name} ${shop.name} ${shop.town}`) * 0.16;
	const isCheapMonth = cheapMonths?.includes(month);
	const dearSeason = cheapMonths ? 1.05 : 1;
	const season = isCheapMonth ? 0.8 : dearSeason;
	const trend = (1 + yearlyRise / 100) ** (-weeksAgo / 52);
	const beforeJump = jump && weeksAgo > jump.weeksAgo ? 1 / (1 + jump.percent / 100) : 1;
	const market = isMarketPrice ? 0.95 + drawOf(`${name} market ${weeksAgo}`) * 0.1 : 1;
	const promotion = drawOf(`${name} promotion ${weeksAgo}`) < 0.05 ? 0.75 : 1;

	return shop.priceFactor * habitOfShop * season * trend * beforeJump * market * promotion;
}

/**
 * One receipt a week over more than two years, the oldest first: what the yearly comparison and the seasons need.
 */
export function seedReceipts(today: string): Omit<InferInput<typeof StoreReceipt.validator>, 'householdId'>[] {
	const day = DateTime.fromISO(today);
	const lastSaturday = day.minus({ days: (day.weekday + 1) % 7 });

	return Array.from({ length: WEEKS }, (_, index) => {
		const weeksAgo = WEEKS - 1 - index;
		const shop = SHOP_ROTATION[weeksAgo % SHOP_ROTATION.length];
		const boughtOn = lastSaturday.minus({ weeks: weeksAgo, days: shop.daysBeforeSaturday });

		const bought = SEED_PURCHASES.filter(
			({ everyWeeks, soldMonths }, position) =>
				(weeksAgo + position) % everyWeeks === 0 && (soldMonths?.includes(boughtOn.month) ?? true),
		);

		return {
			shop: { name: shop.name, town: shop.town },
			boughtOn: boughtOn.toFormat('yyyy-MM-dd'),
			total: null,
			lines: bought.map((purchase) => {
				const { name, category, state = defaultState(category), texts, amount, isWeighed, cents } = purchase;
				const share = isWeighed ? 0.8 + drawOf(`${name} weight ${weeksAgo}`) * 0.4 : 1;
				const price = cents * priceFactorOf(purchase, shop, boughtOn.month, weeksAgo);

				return {
					text: shop.name === SHOPS.ecobrio.name ? texts[1] : texts[0],
					name,
					category,
					state,
					isFood: category !== 'household',
					isStocked: false,
					amount: { ...amount, quantity: isWeighed ? Math.round(amount.quantity * share) : amount.quantity },
					price: isWeighed ? Math.round(price * share) : Math.round(price / 10) * 10 - 1,
				};
			}),
		};
	});
}
