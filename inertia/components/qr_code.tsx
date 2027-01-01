import encodeQR from 'qr';

export function QrCode({ url }: { url: string }) {
	return (
		<div className="flex justify-center rounded-lg bg-white p-4">
			<img alt="" className="size-50" src={`data:image/svg+xml,${encodeURIComponent(encodeQR(url, 'svg'))}`} />
		</div>
	);
}
