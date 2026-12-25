import { inject } from '@adonisjs/core';
import { I18n } from '@adonisjs/i18n';
import vine from '@vinejs/vine';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdDetailsQuery } from '#households/queries/household_details_query';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { NotifyDevices } from '#notifications/actions/notify_devices';
import { MutedMembersQuery } from '#notifications/queries/muted_members_query';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

@inject()
export class NotifyHouseholdCooking {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		code: vine.string(),
		recipeTitle: vine.string(),
	});

	constructor(
		private readonly households: HouseholdDetailsQuery,
		private readonly mutedMembers: MutedMembersQuery,
		private readonly devices: NotifyDevices,
		private readonly i18n: I18n,
	) {}

	async execute(actor: User, input: InferInput<typeof NotifyHouseholdCooking.validator>) {
		const { householdId, code, recipeTitle } = await NotifyHouseholdCooking.validator.validate(input);

		const [household, muted] = await Promise.all([
			this.households.execute(actor, householdId),
			this.mutedMembers.execute(householdId),
		]);

		if (!household) {
			return;
		}

		await Promise.all(
			household.members
				.filter((member) => member.id !== actor.id && !muted.has(member.id))
				.map((member) =>
					this.devices.execute({
						userId: UserIdentifier.fromString(member.id),
						alert: 'householdCooking',
						message: {
							title: recipeTitle,
							body: this.i18n.t('push.cooking.other_member', { name: actor.name }),
							url: `/cook/${code}`,
						},
					}),
				),
		);
	}
}
