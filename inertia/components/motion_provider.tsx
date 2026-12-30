import { LazyMotion, MotionConfig } from 'motion/react';
import { type ReactNode } from 'react';
import { SETTLE } from '~/lib/motion';

async function loadFeatures() {
	const { default: features } = await import('~/lib/motion_features');

	return features;
}

/**
 * The engine of the animations loads after the page. The layout leaves it out of the pages search engines index.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
	return (
		<LazyMotion features={loadFeatures} strict>
			<MotionConfig reducedMotion="user" transition={SETTLE}>
				{children}
			</MotionConfig>
		</LazyMotion>
	);
}
