import { defineRule } from '@oxlint/plugins';

const ARROWS = ['\u2190', '\u2192', '\u21d0', '\u21d2'];

/**
 * Keeps arrows to the icons: a raw character is read aloud and does not
 * follow the size and the stroke of the others.
 */
export const noUiArrowRule = defineRule({
	meta: {
		type: 'problem',
		docs: { description: 'Disallow arrow characters.' },
		messages: {
			arrow: 'Render this arrow with a Lucide icon instead of writing the character.',
		},
	},
	createOnce(context) {
		return {
			Program() {
				const { text } = context.sourceCode;

				for (const arrow of ARROWS) {
					let index = text.indexOf(arrow);

					while (index !== -1) {
						context.report({
							loc: {
								start: context.sourceCode.getLocFromIndex(index),
								end: context.sourceCode.getLocFromIndex(index + arrow.length),
							},
							messageId: 'arrow',
						});
						index = text.indexOf(arrow, index + arrow.length);
					}
				}
			},
		};
	},
});
