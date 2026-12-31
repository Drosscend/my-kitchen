import { roundQuantity } from '#core/quantity';
import { isSameName } from '#core/text';
import { type Amount } from '~/lib/amount_choice';

interface Line {
	name: string;
	amount: Amount | null;
	price: number | null;
}

export interface LineGroup<TLine extends Line> {
	lines: TLine[];
	amount: Amount | null;
	price: number | null;
}

function isSamePack(first: Amount | null, second: Amount | null) {
	const packOf = (amount: Amount) => [amount.unit, amount.container, amount.size].join();

	return first !== null && second !== null && packOf(first) === packOf(second);
}

/**
 * The lines of one product, when their amounts add up: 250 g and one piece stay apart. What else must be the same is
 * told by `kindOf`.
 */
export function groupLines<TLine extends Line>(lines: TLine[], kindOf: (line: TLine) => string) {
	const groups: LineGroup<TLine>[] = [];

	for (const line of lines) {
		const { amount, price } = line;

		const group = groups.find(
			({ lines: [first], amount: sum }) =>
				isSameName(first.name, line.name) && kindOf(first) === kindOf(line) && isSamePack(sum, amount),
		);

		if (group?.amount && amount) {
			group.lines.push(line);
			group.amount = { ...amount, quantity: roundQuantity(group.amount.quantity + amount.quantity) };
			group.price = group.price === null || price === null ? null : group.price + price;
		} else {
			groups.push({ lines: [line], amount, price });
		}
	}

	return groups;
}
