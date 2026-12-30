import { type ComponentProps, useState } from 'react';
import { Stamp } from '~/components/stamp';

interface SlammedStampProps extends Pick<ComponentProps<typeof Stamp>, 'tone' | 'children'> {
	isShown: boolean;
}

/**
 * A stamp that hits the paper when the state it tells begins, and is simply there on a page opened later.
 */
export function SlammedStamp({ isShown, tone, children }: SlammedStampProps) {
	const [wasShown, setWasShown] = useState(isShown);

	if (wasShown && !isShown) {
		setWasShown(false);
	}

	return (
		isShown && (
			<span data-new={wasShown ? undefined : ''} className="inline-flex -rotate-4 motion-safe:data-new:animate-slam">
				<Stamp tone={tone}>{children}</Stamp>
			</span>
		)
	);
}
