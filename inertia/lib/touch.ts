/**
 * A finger on a field brings up the on-screen keyboard, which lifts a bottom sheet and drops it back when it goes down.
 */
export function usesTouch() {
	return !matchMedia('(pointer: fine)').matches;
}
