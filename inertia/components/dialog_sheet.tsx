import { DialogBackdrop, DialogContent } from '@ui-sdk/react/dialog';
import { cn } from 'cn';
import { XIcon } from 'lucide-react';
import { type ComponentProps, type ReactNode } from 'react';
import { Button } from '~/components/ui/button';
import { Dialog, DialogClose } from '~/components/ui/dialog';
import { useTranslate } from '~/lib/translate';

export function DialogSheet(props: ComponentProps<typeof Dialog>) {
	return <Dialog presentation="auto" {...props} />;
}

interface DialogSheetContentProps extends Omit<ComponentProps<typeof DialogContent>, 'children'> {
	children: ReactNode;
}

/**
 * Focusing the sheet rather than its first field keeps the keyboard down. In place, it would take the styles of the row it
 * opens from.
 */
export function DialogSheetContent({ className, children, ...props }: DialogSheetContentProps) {
	const t = useTranslate();

	return (
		<>
			<DialogBackdrop className="fixed inset-0 bg-black/10 transition-opacity duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-xs" />
			<DialogContent
				container={document.body}
				initialFocus="content"
				className={cn(
					'group/dialog-sheet h-fit max-w-md overflow-y-auto overscroll-contain rounded-xl bg-popover p-6 text-sm text-popover-foreground ring-1 ring-foreground/10 outline-none',
					'data-[presentation=dialog]:fixed data-[presentation=dialog]:inset-0 data-[presentation=dialog]:m-auto data-[presentation=dialog]:max-h-[90dvh] data-[presentation=dialog]:w-[calc(100%-2rem)] data-[presentation=dialog]:transition-[opacity,scale] data-[presentation=dialog]:duration-100 data-[presentation=dialog]:data-starting-style:scale-95 data-[presentation=dialog]:data-starting-style:opacity-0 data-[presentation=dialog]:data-ending-style:scale-95 data-[presentation=dialog]:data-ending-style:opacity-0',
					'data-[presentation=sheet]:relative data-[presentation=sheet]:max-h-[min(90dvh,var(--available-height))] data-[presentation=sheet]:max-w-none data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pt-3 data-[presentation=sheet]:pb-[calc(1.5rem+env(safe-area-inset-bottom))]',
					className,
				)}
				{...props}
			>
				<div
					aria-hidden
					className="mx-auto mb-4 hidden h-1.5 w-12 rounded-full bg-muted group-data-[presentation=sheet]/dialog-sheet:block"
				/>
				<div className="grid gap-6">{children}</div>
				<DialogClose
					render={
						<Button
							variant="ghost"
							size="icon-sm"
							className="absolute top-4 right-4 group-data-[presentation=sheet]/dialog-sheet:top-6"
						/>
					}
				>
					<XIcon />
					<span className="sr-only">{t('common.close')}</span>
				</DialogClose>
			</DialogContent>
		</>
	);
}
