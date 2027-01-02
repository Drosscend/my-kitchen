import { type GlobalEvent } from '@inertiajs/core';
import { router } from '@inertiajs/react';
import { useEffect, useSyncExternalStore } from 'react';
import { roundQuantity, totalAmount } from '#core/quantity';
import { type Batch, type Ingredient } from '~/lib/catalog';

const GROUPING_DELAY_MS = 2000;

interface Senders {
	send: (delta: number) => Promise<void>;
	/**
	 * Outlives the page, which hears no answer.
	 */
	sendOnExit: (delta: number) => void;
}

interface Presses extends Senders {
	delta: number;
	timeout: ReturnType<typeof setTimeout>;
}

const waiting = new Map<Batch['id'], Presses>();
const listeners = new Set<() => void>();
const NO_DELTAS: ReadonlyMap<Batch['id'], number> = new Map();
let deltas = NO_DELTAS;
let isSending = false;
let lastTurn = Promise.resolve();

function changed() {
	deltas = new Map([...waiting].map(([batchId, { delta }]) => [batchId, delta]));

	for (const listener of listeners) {
		listener();
	}
}

function subscribe(listener: () => void) {
	listeners.add(listener);

	return () => {
		listeners.delete(listener);
	};
}

/**
 * They stop waiting before they are sent: a visit sends what waits, and would send them again.
 */
function takePresses(batchIds = [...waiting.keys()]) {
	const taken = batchIds.flatMap((batchId) => waiting.get(batchId) ?? []);

	for (const batchId of batchIds) {
		clearTimeout(waiting.get(batchId)?.timeout);
		waiting.delete(batchId);
	}

	return taken.filter(({ delta }) => delta !== 0);
}

export async function sendPresses(batchIds?: Batch['id'][]) {
	const presses = takePresses(batchIds);
	isSending = true;
	const sent = presses.map(({ delta, send }) => send(delta));
	isSending = false;
	changed();
	await Promise.all(sent);
}

/**
 * The session holds the message of one change at a time: two sent together would lose one.
 */
function sendInTurn(batchId: Batch['id']) {
	lastTurn = lastTurn.then(() => sendPresses([batchId]));
}

function sendPressesOnExit() {
	for (const { delta, sendOnExit } of takePresses()) {
		sendOnExit(delta);
	}

	changed();
}

/**
 * The next page shows the stock or the list: it loads once the presses are saved.
 */
function sendPressesBefore(event: GlobalEvent<'before'>) {
	if (isSending) {
		return;
	}

	const { visit } = event.detail;
	const isLeaving = visit.method === 'get' && !visit.async && !visit.prefetch;

	if (isLeaving && [...waiting.values()].some(({ delta }) => delta !== 0)) {
		event.preventDefault();
		void sendPresses().then(() => router.visit(visit.url, visit));
	} else {
		void sendPresses();
	}
}

function sendPressesWhenHidden() {
	if (document.visibilityState === 'hidden') {
		void sendPresses();
	}
}

/**
 * Presses close in time leave as one change, so a slip put right at once reaches neither the server nor the list.
 */
export function pressStock(batchId: Batch['id'], delta: number, senders: Senders) {
	const former = waiting.get(batchId);
	clearTimeout(former?.timeout);

	waiting.set(batchId, {
		delta: roundQuantity((former?.delta ?? 0) + delta),
		...senders,
		timeout: setTimeout(() => sendInTurn(batchId), GROUPING_DELAY_MS),
	});

	changed();
}

export function withBatches(ingredient: Ingredient, batches: Batch[]): Ingredient {
	return { ...ingredient, quantity: 0, ...totalAmount(batches), batches };
}

/**
 * The stock with the presses that wait. A batch pressed down to zero stays until they leave, for a press to bring it
 * back.
 */
export function usePressedStock(ingredients: Ingredient[]) {
	const pressed = useSyncExternalStore(
		subscribe,
		() => deltas,
		() => NO_DELTAS,
	);

	useEffect(() => {
		const stopListening = router.on('before', sendPressesBefore);
		document.addEventListener('visibilitychange', sendPressesWhenHidden);
		window.addEventListener('pagehide', sendPressesOnExit);

		return () => {
			stopListening();
			document.removeEventListener('visibilitychange', sendPressesWhenHidden);
			window.removeEventListener('pagehide', sendPressesOnExit);
			sendPressesOnExit();
		};
	}, []);

	return ingredients.map((ingredient) =>
		ingredient.batches.some(({ id }) => pressed.has(id))
			? withBatches(
					ingredient,
					ingredient.batches.map((batch) => ({
						...batch,
						quantity: roundQuantity(batch.quantity + (pressed.get(batch.id) ?? 0)),
					})),
				)
			: ingredient,
	);
}
