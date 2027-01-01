import { BaseTransformer } from '@adonisjs/core/transformers';
import type { HouseholdDetails } from '#households/queries/household_details_query';

export default class HouseholdOverviewTransformer extends BaseTransformer<{
	household: HouseholdDetails;
	isFollowed: boolean;
}> {
	toObject() {
		const { household, isFollowed } = this.resource;

		return {
			...this.pick(household, ['id', 'name', 'invitations', 'canManage']),
			members: household.members.map((member) => this.pick(member, ['id', 'name', 'email', 'avatar', 'isCreator'])),
			hasCreator: household.creatorId !== null,
			isFollowed,
		};
	}
}
