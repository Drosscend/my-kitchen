import { type ComponentProps, type ReactNode } from 'react';
import { AlertDialogContent } from '~/components/ui/alert-dialog';

/**
 * A confirmation, docked to the bottom on phones like the other dialogs.
 */
export function AlertSheetContent({
	children,
	...props
}: Omit<ComponentProps<typeof AlertDialogContent>, 'children'> & { children: ReactNode }) {
	return (
		<AlertDialogContent
			container={document.body}
			className="max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pt-3 max-sm:pb-[calc(1.5rem+env(safe-area-inset-bottom))] max-sm:data-closed:zoom-out-100 max-sm:data-closed:slide-out-to-bottom max-sm:data-open:zoom-in-100 max-sm:data-open:slide-in-from-bottom data-[size=default]:max-sm:max-w-none data-[size=default]:sm:max-w-md"
			{...props}
		>
			<div aria-hidden className="mx-auto -mb-2 h-1.5 w-12 rounded-full bg-muted sm:hidden" />
			{children}
		</AlertDialogContent>
	);
}
