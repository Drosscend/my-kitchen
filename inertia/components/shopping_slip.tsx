/**
 * The paper that flies to the shopping list with the name of a product.
 */
export function ShoppingSlip({ name }: { name: string }) {
	return (
		<span className="block rounded-[4px_4px_12px_4px] bg-card px-3.5 py-2 text-base font-bold whitespace-nowrap shadow-[0_12px_18px_-8px_rgb(74_55_40/0.6)] ring-1 ring-border">
			{name}
		</span>
	);
}
