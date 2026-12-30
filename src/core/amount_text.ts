import { containerCount, readableUnit, type PackedQuantity } from '#core/quantity';
import { formatAmount } from '#core/text';

type Translate = (identifier: string, values?: Record<string, string | number>) => string;

export function measureText(quantity: number, unit: string, locale: string, t: Translate) {
	const readable = readableUnit(quantity, unit, locale);
	const value = quantity / readable.scale;

	const amount =
		readable.scale === 1
			? formatAmount(value, locale)
			: value.toLocaleString(locale, { maximumFractionDigits: 2, useGrouping: false });

	return `${amount} ${t(`catalog.units.${readable.unit}`, { count: value })}`;
}

/**
 * "2 jars of 420 g", "3 packets" or "840 g".
 */
export function amountText(packed: PackedQuantity, locale: string, t: Translate) {
	const { quantity, unit, container, size } = packed;
	const count = containerCount(packed);

	if (count === null) {
		return measureText(quantity, unit, locale, t);
	}

	const containers = `${formatAmount(count, locale)} ${t(`catalog.containers.${container}`, { count })}`;

	return size === null
		? containers
		: t('catalog.containers_of_size', { containers, size: measureText(size, unit, locale, t) });
}
