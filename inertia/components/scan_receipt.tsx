import { useRouter } from '@adonisjs/inertia/react';
import { CameraIcon, ReceiptTextIcon } from 'lucide-react';
import { type ComponentProps, useRef, useState } from 'react';
import { Button } from '~/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { toast } from '~/components/ui/toast';
import { shrinkPhoto } from '~/lib/receipt_photo';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

/**
 * A little under the 6 MB the server lets through, which count the whole form.
 */
const MAX_FILE_BYTES = 6_000_000;

type ScanReceiptProps = Omit<ComponentProps<typeof Button>, 'onClick' | 'children'>;

/**
 * Several files are several receipts, read one after the other: old ones come in a pile.
 */
export function ScanReceipt(props: ScanReceiptProps) {
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();
	const input = useRef<HTMLInputElement>(null);
	const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);

	async function send(file: Blob, isLast: boolean) {
		const data = new FormData();
		data.append('receipt', file, file.type === 'application/pdf' ? 'receipt.pdf' : 'receipt.jpg');
		data.append('isLast', String(isLast));

		return new Promise<boolean>((resolve) => {
			router.visit(
				{ route: 'receipts.read', routeParams: { household: household.id } },
				{
					data,
					preserveScroll: true,
					preserveState: true,
					onSuccess: (page) => resolve(!page.flash.error),
					onError: () => resolve(false),
					onCancel: () => resolve(false),
				},
			);
		});
	}

	async function read(files: File[]) {
		for (const [index, file] of files.entries()) {
			setProgress({ current: index + 1, total: files.length });
			const photo = await shrinkPhoto(file).catch(() => null);

			if (!photo) {
				toast.error(t('receipts.bad_photo'));
				break;
			}

			if (photo.size > MAX_FILE_BYTES) {
				toast.error(t('receipts.too_large'));
				break;
			}

			const isRead = await send(photo, index === files.length - 1);

			if (!isRead) {
				break;
			}
		}

		setProgress(null);
	}

	return (
		<>
			<Button {...props} onClick={() => input.current?.click()}>
				<CameraIcon data-icon="inline-start" />
				{t('receipts.scan')}
			</Button>
			<input
				ref={input}
				type="file"
				accept="image/jpeg,image/png,image/webp,application/pdf"
				multiple
				className="hidden"
				aria-label={t('receipts.scan')}
				onChange={(event) => {
					const files = [...(event.target.files ?? [])];
					event.target.value = '';
					void read(files);
				}}
			/>
			<Dialog open={progress !== null}>
				<DialogContent showCloseButton={false}>
					<DialogHeader>
						<DialogTitle className="text-xl font-extrabold">{t('receipts.reading')}</DialogTitle>
					</DialogHeader>
					<output className="flex flex-col items-center gap-4 py-6 text-base text-muted-foreground">
						<ReceiptTextIcon aria-hidden className="size-14 animate-pulse text-primary motion-reduce:animate-none" />
						{progress && progress.total > 1
							? t('receipts.progress', { current: progress.current, total: progress.total })
							: t('receipts.wait')}
					</output>
				</DialogContent>
			</Dialog>
		</>
	);
}
