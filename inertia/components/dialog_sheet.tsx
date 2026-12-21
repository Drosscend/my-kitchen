import { Drawer } from '@base-ui/react/drawer';
import { cn } from 'cn';
import { XIcon } from 'lucide-react';
import { Button } from '~/components/ui/button';

/**
 * A dialog that docks to the bottom of the screen on phones, within thumb reach,
 * where a swipe down dismisses it. Dialog parts (trigger, title, header) work inside.
 */
export function DialogSheet({ onOpenChange, ...props }: Drawer.Root.Props) {
	return (
		<Drawer.Root
			onOpenChange={(open, details) => {
				// Base UI does not know the lists of UI SDK: the Escape key closes the open one, not the sheet.
				const isListEscape =
					details.reason === 'escape-key' &&
					(details.event.defaultPrevented || document.querySelector('[popover][data-open]') !== null);

				if (isListEscape) {
					details.cancel();
					details.allowPropagation();
				} else {
					onOpenChange?.(open, details);
				}
			}}
			{...props}
		/>
	);
}

/**
 * It focuses the sheet itself rather than its first field, so the keyboard stays down.
 * Once a field is focused, the sheet scrolls it above the keyboard.
 */
export function DialogSheetContent({ className, children, ...props }: Drawer.Popup.Props) {
	return (
		<Drawer.VirtualKeyboardProvider>
			<Drawer.Portal>
				<Drawer.Backdrop className="fixed inset-0 z-50 min-h-dvh bg-black/10 opacity-[calc(1-var(--drawer-swipe-progress))] transition-opacity duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-starting-style:opacity-0 data-swiping:duration-0 supports-backdrop-filter:backdrop-blur-xs sm:duration-100" />
				<Drawer.Viewport className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
					<Drawer.Popup
						className={cn(
							'relative max-h-[90dvh] w-full translate-y-(--drawer-swipe-movement-y) overflow-y-auto overscroll-contain rounded-t-xl bg-popover p-6 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-sm text-popover-foreground ring-1 ring-foreground/10 transition-[translate,opacity,scale] duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] outline-none data-starting-style:translate-y-full data-ending-style:translate-y-full data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-swiping:duration-0 data-swiping:select-none sm:max-w-md sm:rounded-xl sm:pt-6 sm:pb-6 sm:duration-100 sm:data-starting-style:translate-y-0 sm:data-starting-style:scale-95 sm:data-starting-style:opacity-0 sm:data-ending-style:translate-y-0 sm:data-ending-style:scale-95 sm:data-ending-style:opacity-0',
							className,
						)}
						{...props}
					>
						<div aria-hidden className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-muted sm:hidden" />
						<Drawer.Content className="grid gap-6">{children}</Drawer.Content>
						<Drawer.Close
							render={<Button variant="ghost" size="icon-sm" className="absolute top-4 right-4 max-sm:top-6" />}
						>
							<XIcon />
							<span className="sr-only">Fermer</span>
						</Drawer.Close>
					</Drawer.Popup>
				</Drawer.Viewport>
			</Drawer.Portal>
		</Drawer.VirtualKeyboardProvider>
	);
}
