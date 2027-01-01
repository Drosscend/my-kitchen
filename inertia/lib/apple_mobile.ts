/**
 * An iPad introduces itself as a Mac, which has no touch screen.
 */
export function isAppleMobile() {
	return (
		/iPhone|iPad|iPod/.test(navigator.userAgent) ||
		(navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1)
	);
}
