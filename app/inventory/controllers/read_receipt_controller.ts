import { readFile, unlink } from 'node:fs/promises';
import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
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

	async execute({ request, response, auth, householdId, session, params }: HttpContext) {
		const uploads = request.files('receipt', { size: '6mb', extnames: Object.keys(MEDIA_TYPES) });
		const files = [];

		for (const { extname, isValid, tmpPath } of uploads) {
			const mediaType = Object.entries(MEDIA_TYPES).find(([name]) => name === extname)?.[1];

			if (!tmpPath) {
				continue;
			}

			const data = await readFile(tmpPath, 'base64');
			await unlink(tmpPath);

			if (isValid && mediaType) {
				files.push({ mediaType, data });
			}
		}

		if (files.length === 0 || files.length < uploads.length) {
			throw new OperationRefused({ type: 'receipt_unreadable' });
		}

		const result = await this.readReceipt.execute(auth.getUserOrFail(), {
			householdId: householdId.toString(),
			files,
		});

		session.flash('event', { name: 'receipt-read', data: { outcome: result.ok ? 'ok' : result.error.type } });

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		return request.input('isLast') === 'false'
			? response.redirect().back()
			: response.redirect().toRoute('receipts.show', { household: params.household, id: result.value.id });
	}
}
