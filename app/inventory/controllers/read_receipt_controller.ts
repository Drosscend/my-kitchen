import { readFile, unlink } from 'node:fs/promises';
import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { ReadReceipt } from '#inventory/actions/read_receipt';
import type { HttpContext } from '@adonisjs/core/http';

const MEDIA_TYPES = {
	jpg: 'image/jpeg',
	jpeg: 'image/jpeg',
	png: 'image/png',
	webp: 'image/webp',
	pdf: 'application/pdf',
} as const;

@inject()
export default class ReadReceiptController {
	constructor(private readonly readReceipt: ReadReceipt) {}

	async execute({ request, response, auth, householdId, session, params, i18n }: HttpContext) {
		const file = request.file('receipt', { size: '6mb', extnames: Object.keys(MEDIA_TYPES) });
		const mediaType = Object.entries(MEDIA_TYPES).find(([extname]) => extname === file?.extname)?.[1];

		if (!file?.isValid || !file.tmpPath || !mediaType) {
			session.flash('error', refusalText(i18n, { type: 'receipt_unreadable' }));

			return response.redirect().back();
		}

		const data = await readFile(file.tmpPath, 'base64');
		await unlink(file.tmpPath);

		const result = await this.readReceipt.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
			file: { mediaType, data },
		});

		session.flash('event', { name: 'receipt-read', data: { outcome: result.ok ? 'ok' : result.error.type } });

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().back();
		}

		return request.input('isLast') === 'false'
			? response.redirect().back()
			: response.redirect().toRoute('receipts.show', { household: params.household, id: result.value.id });
	}
}
