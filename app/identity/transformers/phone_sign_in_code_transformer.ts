import { BaseTransformer } from '@adonisjs/core/transformers';
import type { PhoneSignInCodeView } from '#identity/queries/phone_sign_in_code_query';

export default class PhoneSignInCodeTransformer extends BaseTransformer<PhoneSignInCodeView> {
	toObject() {
		return this.pick(this.resource, ['name', 'avatar']);
	}
}
