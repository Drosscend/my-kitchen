const ROW_HEIGHT_PX = 4;

/**
 * Makes a card span the rows of `card-columns` it covers, its bottom padding being the gap below it.
 */
export function fitRows(card: HTMLElement | null) {
	if (!card) {
		return;
	}

	const observer = new ResizeObserver(([entry]) => {
		card.style.gridRowEnd = `span ${Math.max(1, Math.ceil(entry.borderBoxSize[0].blockSize / ROW_HEIGHT_PX))}`;
	});

	observer.observe(card);

	return () => observer.disconnect();
}
