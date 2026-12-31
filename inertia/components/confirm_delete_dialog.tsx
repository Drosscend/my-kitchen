import { type ReactElement, type ReactNode } from 'react';
import { AlertSheetContent } from '~/components/alert_sheet';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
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
			<AlertSheetContent>
				<AlertDialogHeader className="place-items-start text-left">
					<AlertDialogTitle className="text-xl font-extrabold">{title}</AlertDialogTitle>
					<AlertDialogDescription>{description}</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel size="lg">{t('common.cancel')}</AlertDialogCancel>
					<AlertDialogAction variant="destructive" size="lg" onClick={onConfirm}>
						{confirmLabel ?? t('common.delete')}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertSheetContent>
		</AlertDialog>
	);
}
