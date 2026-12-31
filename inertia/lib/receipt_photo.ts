/**
 * The model reads a picture of this size without shrinking it much.
 */
const SHORTEST_SIDE_PX = 1800;
const LONGEST_HEIGHT_PX = 2400;

/**
 * The row where the least is printed, from the one given to the last.
 */
export function emptiestRow({ data, width, height }: Pick<ImageData, 'data' | 'width' | 'height'>, first: number) {
	let emptiest = first;
	let leastInk = Infinity;

	for (let row = first; row < height; row++) {
		let ink = 0;

		for (let column = 1; column < width; column++) {
			const green = (row * width + column) * 4 + 1;
			ink += Math.abs(data[green] - data[green - 4]);
		}

		if (ink < leastInk) {
			leastInk = ink;
			emptiest = row;
		}
	}

	return emptiest;
}

/**
 * A long screenshot shrunk whole can no longer be read: it leaves in pieces, cut between two lines.
 */
async function piecesOf(photo: File) {
	const image = await createImageBitmap(photo);
	const scale = Math.min(1, SHORTEST_SIDE_PX / Math.min(image.width, image.height));
	const width = Math.round(image.width * scale);
	const height = Math.round(image.height * scale);
	const pieces: Blob[] = [];
	let top = 0;

	while (top < height) {
		const canvas = new OffscreenCanvas(width, Math.min(LONGEST_HEIGHT_PX, height - top));
		const context = canvas.getContext('2d', { willReadFrequently: true });

		if (!context) {
			throw new Error('This browser draws no picture');
		}

		context.drawImage(image, 0, -top, width, height);

		if (top + canvas.height < height) {
			const piece = context.getImageData(0, 0, width, canvas.height);
			canvas.height = emptiestRow(piece, Math.round(LONGEST_HEIGHT_PX * 0.85));
			context.putImageData(piece, 0, 0);
		}

		const jpeg = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.88 });
		pieces.push(jpeg);
		top += canvas.height;
	}

	image.close();

	return pieces;
}

/**
 * One photo after the other: a phone may lack the memory to open them all at once. A PDF leaves as it is.
 */
export async function receiptPictures(files: File[]) {
	const pictures: Blob[] = [];

	for (const file of files) {
		const pieces = file.type.startsWith('image/') ? await piecesOf(file) : [file];
		pictures.push(...pieces);
	}

	return pictures;
}
