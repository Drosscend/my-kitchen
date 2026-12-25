import { type ReactElement, type ReactNode } from 'react';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '~/components/ui/alert-dialog';
import { useTranslate } from '~/lib/translate';

interface ConfirmDeleteDialogProps {
	title: string;
	description: ReactNode;
	trigger: ReactElement;
	onConfirm: () => void;
	confirmLabel?: string;
}

export function ConfirmDeleteDialog({
	title,
	description,
	trigger,
	onConfirm,
	confirmLabel,
}: ConfirmDeleteDialogProps) {
	const t = useTranslate();

	return (
		<AlertDialog>
			<AlertDialogTrigger render={trigger} />
			<AlertDialogContent
				container={document.body}
				className="max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pt-3 max-sm:pb-[calc(1.5rem+env(safe-area-inset-bottom))] max-sm:data-closed:zoom-out-100 max-sm:data-closed:slide-out-to-bottom max-sm:data-open:zoom-in-100 max-sm:data-open:slide-in-from-bottom data-[size=default]:max-sm:max-w-none data-[size=default]:sm:max-w-md"
			>
				<div aria-hidden className="mx-auto -mb-2 h-1.5 w-12 rounded-full bg-muted sm:hidden" />
				<AlertDialogHeader className="place-items-start text-left">
					<AlertDialogTitle className="text-xl font-extrabold">{title}</AlertDialogTitle>
					<AlertDialogDescription>{description}</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
					<AlertDialogAction variant="destructive" onClick={onConfirm}>
						{confirmLabel ?? t('common.delete')}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
