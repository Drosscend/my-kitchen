import { useEffect, useState } from 'react';
import { type Data } from '@generated/data';
import { BasketDrawing } from '~/components/basket_drawing';
import { PriceCurve } from '~/components/price_curve';
import { RecipeIngredient } from '~/components/recipe_detail';
import { ShoppingColumns } from '~/components/shopping_amount';
import { ShoppingLine, ShopPrice } from '~/components/shopping_line';
import { Stamp } from '~/components/stamp';
import { StickyNote } from '~/components/sticky_note';
import { type Catalog } from '~/lib/catalog';
import { type PriceHistory, type ShoppingPrices, usePriceFormat } from '~/lib/prices';
import { useQuantityFormat } from '~/lib/quantities';
import { type ShoppingItem } from '~/lib/shopping_types';
import { useTranslate } from '~/lib/translate';

type Sample = Data.Welcome.SampleKitchen;

const UNDATED = { expiresOn: null, daysLeft: null, expiryStatus: 'none' } as const;

export function PantryScene({ notes, tracksExpiry }: { notes: Sample['notes']; tracksExpiry: boolean }) {
	const format = useQuantityFormat();

	return (
		<ul inert className="grid grid-cols-2 gap-x-3 gap-y-6 pt-3 md:gap-x-5 md:gap-y-7">
			{notes.map(({ amount, ...note }) => (
				<StickyNote
					key={note.id}
					ingredient={tracksExpiry ? note : { ...note, ...UNDATED }}
					amount={format.amount(amount)}
					className="nth-[4n]:rotate-1 nth-[4n+1]:-rotate-2 nth-[4n+2]:rotate-[1.5deg] nth-[4n+3]:rotate-1"
				/>
			))}
		</ul>
	);
}

const TAKEN_AFTER_MS = [400, 650, 900];

interface ShoppingSceneProps {
	items: ShoppingItem[];
	prices: ShoppingPrices['items'];
	catalog: Catalog;
	tracksPrices: boolean;
}

function CheapestPrice({ prices }: { prices: ShoppingPrices['items'][number] }) {
	const { perUnit } = usePriceFormat(prices);
	const [cheapest] = prices.shops;

	return <ShopPrice shop={cheapest.shop} price={perUnit(cheapest.cents)} />;
}

export function ShoppingScene({ items, prices, catalog, tracksPrices }: ShoppingSceneProps) {
	const t = useTranslate();
	const [takenCount, setTakenCount] = useState(0);
	const shown = items.map((item, index) => ({ ...item, taken: index < takenCount ? item.wanted : null }));

	useEffect(() => {
		const timeouts = TAKEN_AFTER_MS.map((delay, index) => setTimeout(() => setTakenCount(index + 1), delay));

		return () => {
			for (const timeout of timeouts) {
				clearTimeout(timeout);
			}
		};
	}, []);

	return (
		<div inert className="@container pinned bg-card px-4 pb-1 shopping-columns">
			<div className="flex h-16 items-center gap-3">
				<BasketDrawing items={shown.filter(({ taken }) => taken)} className="-mt-5" />
				<h2 className="flex-1 text-xl">{t('shopping.title')}</h2>
				<ShoppingColumns />
			</div>
			<ul>
				{shown.map((item) => {
					const known = prices.find(({ itemId }) => itemId === item.id);

					return (
						<li key={item.id} className="flex border-t border-dashed max-md:nth-[n+4]:hidden">
							<ShoppingLine item={item} recipes={[]} prices={known} catalog={catalog}>
								{tracksPrices && known && <CheapestPrice prices={known} />}
							</ShoppingLine>
						</li>
					);
				})}
			</ul>
		</div>
	);
}

export function RecipeScene({
	recipe,
	ingredients,
	tracksPrices,
}: {
	recipe: Sample['recipe'];
	ingredients: Sample['recipeIngredients'];
	tracksPrices: boolean;
}) {
	const t = useTranslate();
	const { money } = usePriceFormat({ currency: recipe.currency, unit: 'g', container: null });

	return (
		<div inert className="mb-2.5 rounded-xl bg-card px-5 pt-5 pb-2 paper-stack">
			<h2 className="text-2xl leading-tight">{recipe.title}</h2>
			{tracksPrices && (
				<p className="mt-1 text-base text-muted-foreground">
					{t('prices.per_serving', { amount: money(recipe.servingCents) })}
				</p>
			)}
			<ul className="mt-2 divide-y divide-ruling text-base">
				{ingredients.map((ingredient) => (
					<RecipeIngredient key={ingredient.ref} ingredient={ingredient} departureDelay={0} />
				))}
			</ul>
		</div>
	);
}

export function PriceScene({ name, history }: { name: string; history: PriceHistory }) {
	const t = useTranslate();
	const { money, unit } = usePriceFormat(history);

	return (
		<div inert className="pinned bg-card px-5 pt-5 pb-3">
			<h2 className="text-xl">{name}</h2>
			<p className="mt-2 mb-3 flex items-center gap-2 text-muted-foreground">
				<b className="text-4xl leading-none font-extrabold tracking-tight text-foreground font-stretch-80% tabular-nums">
					{money(history.cents)}
				</b>
				<span className="text-base">/ {unit}</span>
				{history.isLow && (
					<span className="ml-auto">
						<Stamp tone="ok">{t('prices.low')}</Stamp>
					</span>
				)}
			</p>
			<PriceCurve history={history} />
		</div>
	);
}
