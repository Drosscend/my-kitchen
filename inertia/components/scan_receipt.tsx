import { useRouter } from '@adonisjs/inertia/react';
import { CameraIcon, Trash2Icon } from 'lucide-react';
import { type ComponentProps, type ReactNode, useRef, useState } from 'react';
import { AlertSheetContent } from '~/components/alert_sheet';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { ReceiptReading } from '~/components/receipt_reading';
import { AlertDialog, AlertDialogHeader, AlertDialogTitle } from '~/components/ui/alert-dialog';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle } from '~/components/ui/dialog';
import { toast } from '~/components/ui/toast';
import { receiptPictures } from '~/lib/receipt_photo';
import { useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

/**
 * A little under the 6 MB the server lets through, which count the whole form.
 */
const MAX_RECEIPT_BYTES = 6_000_000;

interface ReceiptPhotoProps {
	photo: File;
	number: number;
	onRemove: () => void;
}

function ReceiptPhoto({ photo, number, onRemove }: ReceiptPhotoProps) {
	const t = useTranslate();

	function showPhoto(image: HTMLImageElement) {
		const url = URL.createObjectURL(photo);
		image.src = url;

		return () => URL.revokeObjectURL(url);
	}

	return (
		<li className="relative">
			<img ref={showPhoto} alt="" className="aspect-3/4 w-full rounded-lg border object-cover" />
			<Button
				variant="secondary"
				size="icon"
				aria-label={t('receipts.remove_photo', { number })}
				className="absolute right-1 bottom-1"
				onClick={onRemove}
			>
				<Trash2Icon />
			</Button>
		</li>
	);
}

interface ScanReceiptProps extends Omit<ComponentProps<typeof Button>, 'onClick' | 'children'> {
	children: ReactNode;
}

/**
 * Several photos are one long receipt taken in parts, or a pile of old ones read one after the other: only the member knows.
 */
export function ScanReceipt({ children, ...props }: ScanReceiptProps) {
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();
	const input = useRef<HTMLInputElement>(null);
	const [photos, setPhotos] = useState<File[]>([]);
	const [isAsking, setAsking] = useState(false);
	const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);

	async function send(pictures: Blob[], isLast: boolean) {
		const data = new FormData();

		for (const picture of pictures) {
			data.append('receipt[]', picture, picture.type === 'application/pdf' ? 'receipt.pdf' : 'receipt.jpg');
		}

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

	async function read(receipts: File[][]) {
		setAsking(false);

		for (const [index, files] of receipts.entries()) {
			setProgress({ current: index + 1, total: receipts.length });
			const pictures = await receiptPictures(files).catch(() => null);

			if (!pictures) {
				toast.error(t('receipts.bad_photo'));
				break;
			}

			if (pictures.reduce((bytes, { size }) => bytes + size, 0) > MAX_RECEIPT_BYTES) {
				toast.error(t('receipts.too_large'));
				break;
			}

			const isRead = await send(pictures, index === receipts.length - 1);

			if (!isRead) {
				break;
			}
		}

		setProgress(null);
	}

	return (
		<>
			<Button
				{...props}
				onClick={() => {
					setPhotos([]);
					input.current?.click();
				}}
			>
				<CameraIcon data-icon="inline-start" />
				{children}
			</Button>
			<input
				ref={input}
				type="file"
				accept={`image/jpeg,image/png,image/webp${isAsking ? '' : ',application/pdf'}`}
				multiple
				className="hidden"
				aria-label={t('receipts.scan')}
				onChange={(event) => {
					const files = [...(event.target.files ?? [])];
					event.target.value = '';

					if (files.length > 0 && files.every(({ type }) => type.startsWith('image/'))) {
						setPhotos((current) => [...current, ...files]);
						setAsking(true);
					} else {
						void read(files.map((file) => [file]));
					}
				}}
			/>
			<DialogSheet open={isAsking} onOpenChange={setAsking}>
				<DialogSheetContent>
					<DialogHeader>
						<DialogTitle className="pr-8 text-xl font-extrabold">
							{photos.length > 1 ? t('receipts.how_many') : t('receipts.scan')}
						</DialogTitle>
					</DialogHeader>
					<ul className="grid grid-cols-3 gap-3">
						{photos.map((photo, index) => (
							<ReceiptPhoto
								key={`${photo.name} ${photo.lastModified} ${index}`}
								photo={photo}
								number={index + 1}
								onRemove={() => {
									setPhotos(photos.filter((other) => other !== photo));
									setAsking(photos.length > 1);
								}}
							/>
						))}
					</ul>
					<Button size="lg" variant="outline" onClick={() => input.current?.click()}>
						<CameraIcon data-icon="inline-start" />
						{t('receipts.add_photo')}
					</Button>
					<div className="grid gap-3">
						<Button
							size="lg"
							onClick={() => void read([photos.toSorted((first, second) => first.lastModified - second.lastModified)])}
						>
							{photos.length > 1 ? t('receipts.one_in_parts') : t('receipts.read')}
						</Button>
						{photos.length > 1 && (
							<Button size="lg" variant="outline" onClick={() => void read(photos.map((photo) => [photo]))}>
								{t('receipts.one_per_photo', { count: photos.length })}
							</Button>
						)}
					</div>
				</DialogSheetContent>
			</DialogSheet>
			<AlertDialog open={progress !== null}>
				<AlertSheetContent>
					<AlertDialogHeader>
						<AlertDialogTitle className="text-xl font-extrabold">{t('receipts.reading')}</AlertDialogTitle>
					</AlertDialogHeader>
					<output className="flex flex-col items-center gap-4 text-base text-muted-foreground">
						<ReceiptReading />
						{progress && progress.total > 1
							? t('receipts.progress', { current: progress.current, total: progress.total })
							: t('receipts.wait')}
					</output>
				</AlertSheetContent>
			</AlertDialog>
		</>
	);
}
