import { inject } from '@adonisjs/core';
import { FiledProductQuery } from '#inventory/queries/filed_product_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class FiledProductController {
	static readonly validator = FiledProductQuery.validator;

	constructor(private readonly filedProduct: FiledProductQuery) {}

	async execute({ auth, householdId, request, response }: HttpContext) {
		const product = await this.filedProduct.execute(auth.getUserOrFail(), householdId, request.only(['name']));

		return response.json({ product });
	}
}
