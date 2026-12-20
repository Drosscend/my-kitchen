/**
 * Whether the main pointer is a finger: a field then brings up the on-screen keyboard,
 * which lifts a bottom sheet and drops it back when it goes down.
 */
export function usesTouch() {
	return !matchMedia('(pointer: fine)').matches;
}
