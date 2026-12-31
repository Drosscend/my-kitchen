/**
 * Why the server refused a part of the recipe, under that part.
 */
export function Refusal({ message, id }: { message?: string; id?: string }) {
	return (
		message && (
			<p id={id} role="alert" data-refusal className="mt-1.5 text-sm text-destructive">
				{message}
			</p>
		)
	);
}
