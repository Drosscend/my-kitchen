/**
 * The longest side the model reads without shrinking the photo itself.
 */
const LONGEST_SIDE_PX = 2400;

/**
 * A phone takes photos of several megabytes: smaller, they leave faster and cost less to read. A PDF
 * leaves as it is.
 */
export async function shrinkPhoto(file: File) {
	if (!file.type.startsWith('image/')) {
		return file;
	}

	const image = await createImageBitmap(file);
	const scale = Math.min(1, LONGEST_SIDE_PX / Math.max(image.width, image.height));
	const canvas = document.createElement('canvas');
	canvas.width = Math.round(image.width * scale);
	canvas.height = Math.round(image.height * scale);
	canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
	image.close();

	return new Promise<Blob | null>((resolve) => {
		canvas.toBlob(resolve, 'image/jpeg', 0.88);
	});
}
