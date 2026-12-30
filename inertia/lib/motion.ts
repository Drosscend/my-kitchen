import { type Transition } from 'motion/react';

/**
 * The pace of every animation. One written in CSS takes it from `duration-300 ease-settle`.
 */
export const SETTLE = { duration: 0.3, ease: [0.32, 0.72, 0, 1] } satisfies Transition;

export const FLIGHT_SECONDS = 0.5;

const STAGGER_SECONDS = 0.05;
const LONGEST_STAGGER_SECONDS = 0.4;

/**
 * The delay of a row in a list that moves one row after the other: a hundred rows take no longer than eight.
 */
export function staggerDelay(index: number, count: number) {
	return index * Math.min(STAGGER_SECONDS, LONGEST_STAGGER_SECONDS / count);
}
