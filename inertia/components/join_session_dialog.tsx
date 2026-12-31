import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { JoinSessionForm } from '~/components/join_session_form';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { usesTouch } from '~/lib/touch';
import { useTranslate } from '~/lib/translate';

export function JoinSessionDialog() {
	const t = useTranslate();

	return (
		<DialogSheet>
			<DialogTrigger render={<Button variant="outline">{t('cooking.join.title')}</Button>} />
			<DialogSheetContent initialFocus={usesTouch() ? 'content' : 'auto'}>
				<DialogHeader>
					<DialogTitle className="pr-8 text-xl font-extrabold">{t('cooking.join.title')}</DialogTitle>
				</DialogHeader>
				<JoinSessionForm />
			</DialogSheetContent>
		</DialogSheet>
	);
}
