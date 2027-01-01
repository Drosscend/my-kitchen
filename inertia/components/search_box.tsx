import { cn } from 'cn';
import { SearchIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '~/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group';

interface SearchBoxProps {
	label: string;
	placeholder: string;
	value: string;
	onValueChange: (value: string) => void;
	className?: string;
}

/**
 * On phones, a round button brings the box back once the page scrolled it away.
 */
export function SearchBox({ label, placeholder, value, onValueChange, className }: SearchBoxProps) {
	const [input, setInput] = useState<HTMLInputElement | null>(null);
	const [isAway, setAway] = useState(false);

	useEffect(() => {
		if (!input) {
			return;
		}

		const observer = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting));
		observer.observe(input);

		return () => observer.disconnect();
	}, [input]);

	return (
		<>
			<InputGroup className={cn('flex-1 bg-card', className)}>
				<InputGroupAddon align="inline-start">
					<SearchIcon />
				</InputGroupAddon>
				<InputGroupInput
					ref={setInput}
					type="search"
					aria-label={label}
					placeholder={placeholder}
					value={value}
					onChange={(event) => onValueChange(event.target.value)}
				/>
			</InputGroup>
			{isAway && (
				<Button
					variant="outline"
					size="icon"
					aria-label={label}
					onClick={() => {
						input?.scrollIntoView({ block: 'center' });
						input?.focus({ preventScroll: true });
					}}
					className="fixed right-5 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-30 size-12 rounded-full text-primary shadow-[0_12px_28px_-10px_rgb(41_35_30/0.5)] in-has-data-floating-action:bottom-[calc(9.25rem+env(safe-area-inset-bottom))] motion-safe:animate-appear md:hidden"
				>
					<SearchIcon className="size-5" />
				</Button>
			)}
		</>
	);
}
