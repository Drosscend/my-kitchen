import { type Gesture } from '~/lib/offline_rules';

const STORAGE_KEY = 'held-gestures';

/**
 * The gestures the server has not answered yet, in the order they were made. They live on the device, each user having
 * their own, so that they survive the page and a sign-out.
 */
export class GestureQueue {
	#userId: string | null = null;
	/**
	 * What the server called the things the gestures created, which the screen may still show under their first name.
	 */
	readonly #names = new Map<Gesture['id'], string>();

	get userId() {
		return this.#userId;
	}

	/**
	 * Read each time: another tab may have added to them or sent some.
	 */
	get gestures(): Gesture[] {
		return this.#userId ? JSON.parse(localStorage.getItem(`${STORAGE_KEY}.${this.#userId}`) ?? '[]') : [];
	}

	get first(): Gesture | undefined {
		return this.gestures[0];
	}

	get isEmpty() {
		return this.gestures.length === 0;
	}

	open(userId: string | null) {
		this.#userId = userId;
	}

	/**
	 * A patch replaces the one that waits to change the same fields of the same thing, unless a gesture of another kind
	 * came between them. On other fields each one leaves, or the refusal of one would take the other away.
	 */
	add(gesture: Gesture) {
		const gestures = this.gestures;
		const lastOther = gestures.findLastIndex(({ method }) => method !== 'patch');

		const isReplaced = ({ url, data }: Gesture, index: number) =>
			gesture.method === 'patch' &&
			index > lastOther &&
			url === gesture.url &&
			Object.keys(Object(data)).every((field) => field in Object(gesture.data));

		this.#store([...gestures.filter((former, index) => !isReplaced(former, index)), gesture]);
	}

	/**
	 * The gestures left speak of what this one created under the name the server gave.
	 */
	remove({ id }: Gesture, name?: string) {
		if (name) {
			this.#names.set(id, name);
		}

		this.#store(this.named(this.gestures.filter((gesture) => gesture.id !== id)));
	}

	/**
	 * The value with the names of the server in place of the first ones. A form with a file, such as the photo of a
	 * receipt, speaks of no gesture.
	 */
	named<TValue>(value: TValue): TValue {
		if (value instanceof FormData) {
			return value;
		}

		let text = JSON.stringify(value ?? null);

		for (const [id, name] of this.#names) {
			text = text.replaceAll(id, name);
		}

		return JSON.parse(text);
	}

	#store(gestures: Gesture[]) {
		localStorage.setItem(`${STORAGE_KEY}.${this.#userId}`, JSON.stringify(gestures));
	}
}
