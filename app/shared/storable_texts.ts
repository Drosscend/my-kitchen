import vine from '@vinejs/vine';

type Sent = string | number | boolean | null | undefined | Sent[] | { [name: string]: Sent };

/**
 * Takes out of the texts a client sent what Postgres refuses to store: the null character, and half of a pair of
 * surrogates.
 */
export function withStorableTexts(sent: { [name: string]: Sent }): { [name: string]: Sent };
export function withStorableTexts(sent: Sent): Sent;
export function withStorableTexts(sent: Sent): Sent {
	if (vine.helpers.isString(sent)) {
		return sent.replaceAll(/[\0\p{Cs}]/gu, '');
	}

	if (Array.isArray(sent)) {
		return sent.map((item) => withStorableTexts(item));
	}

	return vine.helpers.isObject(sent)
		? Object.fromEntries(Object.entries(sent).map(([name, value]) => [name, withStorableTexts(value)]))
		: sent;
}
