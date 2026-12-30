const ROW_HEIGHT_PX = 4;

/**
 * Makes a card span the rows of `card-columns` it covers, its bottom padding being the gap below it. The first measure
 * does not wait for the observer: Inertia restores the scroll before it, on a page that would still be too short.
 */
export function fitRows(card: HTMLElement | null) {
	if (!card) {
		return;
	}

	const fit = () => {
		card.style.gridRowEnd = `span ${Math.ceil(card.offsetHeight / ROW_HEIGHT_PX)}`;
	};

	fit();

	const observer = new ResizeObserver(fit);

	observer.observe(card);

	return () => observer.disconnect();
}
