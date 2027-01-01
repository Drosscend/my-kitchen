import { inject } from '@adonisjs/core';
import mail from '@adonisjs/mail/services/main';
import vine from '@vinejs/vine';
import { DateTime } from 'luxon';
import { appUrl } from '#config/app';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import {
	INVITATION_VALIDITY_DAYS,
	InvitationIdentifier,
	invitationPath,
} from '#households/domain/household_invitation';
import { InvitationSent } from '#households/events/invitation_sent';
import HouseholdInvitationMail from '#households/mails/household_invitation_mail';
import { HouseholdMemberIdsQuery } from '#households/queries/household_member_ids_query';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdInvitationRepository } from '#households/repositories/household_invitation_repository';
import { HouseholdRepository } from '#households/repositories/household_repository';
import { EmailAddress, MAX_EMAIL_LENGTH, type InvalidEmailAddressError } from '#identity/domain/email_address';
import { generateSecureToken } from '#identity/domain/secure_token';
import { UserProfilesQuery } from '#identity/queries/user_profiles_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { NotCreatorError } from '#households/domain/household';
import type { AlreadyMemberError } from '#households/domain/household_invitation';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type InviteByEmailResult = Result<void, NotCreatorError | AlreadyMemberError | InvalidEmailAddressError>;

/**
 * The creator never learns which addresses have an account.
 */
@inject()
export class InviteByEmail {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		email: vine.string().trim().email().maxLength(MAX_EMAIL_LENGTH),
	});

	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly memberIds: HouseholdMemberIdsQuery,
		private readonly profiles: UserProfilesQuery,
		private readonly households: HouseholdRepository,
		private readonly invitations: HouseholdInvitationRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof InviteByEmail.validator>): Promise<InviteByEmailResult> {
		const { householdId, ...validated } = await InviteByEmail.validator.validate(input);
		const email = EmailAddress.create(validated.email);

		if (!email.ok) {
			return email;
		}

		const token = generateSecureToken();

		const invited = await this.transactions.run(
			async (): Promise<Result<{ householdName: string }, NotCreatorError | AlreadyMemberError>> => {
				const household = await this.households.lock(householdId);
				const role = await this.roles.execute(actor, householdId);

				if (!household || role !== 'creator') {
					return err({ type: 'not_creator' });
				}

				const memberIds = await this.memberIds.execute(householdId);
				const members = await this.profiles.execute(memberIds);

				if (members.values().some((member) => member.email === email.value.toString())) {
					return err({ type: 'already_member' });
				}

				await this.invitations.create({
					id: InvitationIdentifier.generate(),
					householdId,
					invitedById: actor.getIdentifier(),
					email: email.value,
					tokenHash: token.hash,
					expiresAt: DateTime.now().plus({ days: INVITATION_VALIDITY_DAYS }).toJSDate(),
				});

				await mail.sendLater(
					new HouseholdInvitationMail(
						{ email: email.value.toString(), locale: actor.locale, timeZone: actor.timeZone },
						{
							inviterName: actor.name,
							householdName: household.name,
							url: `${appUrl}${invitationPath(token.value)}`,
						},
					),
				);

				return ok({ householdName: household.name });
			},
		);

		if (!invited.ok) {
			return invited;
		}

		await InvitationSent.dispatch({
			householdId,
			householdName: invited.value.householdName,
			inviterName: actor.name,
			email: email.value,
			path: invitationPath(token.value),
		});

		return ok(undefined);
	}
}
