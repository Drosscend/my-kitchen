import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { QrCode } from '~/components/qr_code';
import { ShareButton } from '~/components/share_button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { useTranslate } from '~/lib/translate';

interface ShareSessionDialogProps {
	code: string;
	url: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function ShareSessionDialog({ code, url, open, onOpenChange }: ShareSessionDialogProps) {
	const t = useTranslate();

	return (
		<DialogSheet open={open} onOpenChange={onOpenChange}>
			<DialogSheetContent className="text-center">
				<DialogHeader>
					<DialogTitle className="text-xl font-extrabold">{t('cooking.scan')}</DialogTitle>
				</DialogHeader>
				<QrCode url={url} />
				<p className="text-3xl font-bold tracking-[0.3em] tabular-nums">{code}</p>
				<p className="text-xs break-all text-muted-foreground">{url}</p>
				<ShareButton data={{ title: t('cooking.share_title'), url }} size="lg" />
			</DialogSheetContent>
		</DialogSheet>
	);
}
