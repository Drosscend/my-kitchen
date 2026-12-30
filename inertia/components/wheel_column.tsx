import { useId, useRef, useState } from 'react';

interface WheelColumnProps<TValue> {
	label: string;
	/**
	 * Read once: a value that left the list while it turns would shift the others under the finger.
	 */
	initialValues: TValue[];
	labelOf: (value: TValue) => string;
	value: TValue;
	onChange: (value: TValue) => void;
}

/**
 * The scroll position is the choice: it is only set when the column appears, so give a column whose values change
 * another key.
 */
export function WheelColumn<TValue extends string | number | null>({
	label,
	initialValues,
	labelOf,
	value,
	onChange,
}: WheelColumnProps<TValue>) {
	const name = useId();
	const [values] = useState(initialValues);
	const column = useRef<HTMLDivElement>(null);
	const isPlaced = useRef(false);
	const chosen = values.indexOf(value);

	function rowHeight(list: HTMLElement) {
		return list.scrollHeight / (values.length + 2);
	}

	/**
	 * A dialog that opens lays its content out after it is mounted: until then, the column cannot turn.
	 */
	function attach(list: HTMLDivElement) {
		column.current = list;

		const layouts = new ResizeObserver(() => {
			if (!isPlaced.current && list.clientHeight > 0) {
				list.scrollTop = chosen * rowHeight(list);
				isPlaced.current = true;
			}
		});

		layouts.observe(list);

		return () => layouts.disconnect();
	}

	function rollTo(index: number) {
		const list = column.current;
		list?.scrollTo({ top: index * rowHeight(list), behavior: 'smooth' });
	}

	function settle(list: HTMLElement) {
		const index = Math.round(list.scrollTop / rowHeight(list));

		if (isPlaced.current && index !== chosen && index < values.length) {
			onChange(values[index]);
		}
	}

	return (
		<fieldset aria-label={label} className="min-w-0 rounded-lg has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
			{/* Chrome does not snap a fieldset that scrolls. */}
			<div
				ref={attach}
				onScroll={(event) => settle(event.currentTarget)}
				className="relative h-33 snap-y snap-mandatory [scrollbar-width:none] overflow-y-auto overscroll-contain"
			>
				<div className="h-11" />
				{values.map((option, index) => (
					<label
						key={option}
						data-chosen={index === chosen ? '' : undefined}
						className="relative flex h-11 cursor-pointer snap-center items-center justify-center text-base font-medium whitespace-nowrap text-muted-foreground tabular-nums data-chosen:text-[19px] data-chosen:font-bold data-chosen:text-foreground"
					>
						<input
							type="radio"
							name={name}
							checked={index === chosen}
							onChange={() => rollTo(index)}
							className="absolute inset-0 cursor-pointer opacity-0"
						/>
						{labelOf(option)}
					</label>
				))}
				<div className="h-11" />
			</div>
		</fieldset>
	);
}
