/**
 * A QR code stays readable in a photo of this size, even when it fills a tenth of it.
 */
const LONGEST_SIDE_PX = 1600;

/**
 * The QR code of a session holds its address, whatever the site it was shared from.
 */
export function sessionCodeOf(address: string) {
	return address.match(/\/cook\/(\d{6})$/)?.[1] ?? null;
}

export async function readSessionCode(photo: File) {
	const { decodeQR } = await import('qr/decode.js');
	const image = await createImageBitmap(photo);
	const scale = Math.min(1, LONGEST_SIDE_PX / Math.max(image.width, image.height));
	const width = Math.round(image.width * scale);
	const height = Math.round(image.height * scale);
	const context = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });

	if (!context) {
		throw new Error('This browser draws no picture');
	}

	context.drawImage(image, 0, 0, width, height);
	image.close();

	return sessionCodeOf(decodeQR(context.getImageData(0, 0, width, height)));
}
