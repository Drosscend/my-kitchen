import { SearchIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '~/components/ui/button';

/**
 * On phones, brings back a search box the list scrolled away.
 */
export function SearchShortcut({ searchBox, label }: { searchBox: HTMLInputElement | null; label: string }) {
	const [isAway, setAway] = useState(false);

	useEffect(() => {
		if (!searchBox) {
			return;
		}

		const observer = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting));
		observer.observe(searchBox);

		return () => observer.disconnect();
	}, [searchBox]);

	return (
		isAway && (
			<Button
				variant="outline"
				size="icon"
				aria-label={label}
				onClick={() => {
					searchBox?.scrollIntoView({ block: 'center' });
					searchBox?.focus({ preventScroll: true });
				}}
				className="fixed right-5 bottom-[calc(9.25rem+env(safe-area-inset-bottom))] z-30 size-12 rounded-full border-input bg-card text-primary shadow-[0_12px_28px_-10px_rgb(41_35_30/0.5)] motion-safe:animate-appear md:hidden"
			>
				<SearchIcon className="size-5" />
			</Button>
		)
	);
}
