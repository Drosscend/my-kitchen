const LINE_WIDTHS_PERCENT = [52, 36, 62, 45, 57, 40, 50, 52];

/**
 * A receipt under a reading line, for as long as the wait lasts.
 */
export function ReceiptReading() {
	return (
		<span aria-hidden className="grid w-full justify-items-center overflow-hidden rounded-lg bg-secondary px-4 py-5">
			<span className="relative grid w-49 gap-5.5 overflow-hidden rounded-xs bg-card px-3.5 py-6 shadow-[0_10px_18px_-12px_rgb(74_55_40/0.7)]">
				{LINE_WIDTHS_PERCENT.map((width, index) => (
					<span key={index} className="flex justify-between">
						<span style={{ width: `${width}%` }} className="h-1.75 rounded-full bg-border" />
						<span className="h-1.75 w-7.5 rounded-full bg-border" />
					</span>
				))}
				<span className="absolute inset-0 animate-reading border-b-[2.5px] border-primary bg-linear-to-t from-primary/20 to-20% motion-reduce:hidden" />
			</span>
		</span>
	);
}
