/**
 * Each one has its drawing in `public/avatars`.
 */
export const AVATARS = [
	'lemon',
	'apple',
	'pear',
	'strawberry',
	'cherries',
	'banana',
	'orange',
	'watermelon',
	'pineapple',
	'grapes',
	'peach',
	'kiwi',
	'blueberry',
	'coconut',
	'tomato',
	'eggplant',
	'carrot',
	'avocado',
	'onion',
	'mushroom',
	'broccoli',
	'bell-pepper',
	'corn',
	'peas',
	'radish',
	'pumpkin',
	'chili',
	'potato',
	'artichoke',
	'garlic',
	'cucumber',
	'egg',
	'cheese',
	'toast',
	'croissant',
	'butter',
	'milk',
	'honey',
	'onigiri',
	'cookie',
	'donut',
	'sushi',
	'fish',
	'pizza',
	'ice-cream',
	'hazelnut',
	'chocolate',
	'tea',
] as const;

export type AvatarName = (typeof AVATARS)[number];

export function randomAvatar() {
	return AVATARS[Math.floor(Math.random() * AVATARS.length)];
}

export function avatarOf(name: string) {
	const avatar = AVATARS.find((candidate) => candidate === name);

	if (!avatar) {
		throw new Error(`Unknown avatar "${name}"`);
	}

	return avatar;
}
