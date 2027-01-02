import { inject } from '@adonisjs/core';
import { sql, type Selectable } from 'kysely';
import { avatarOf, type AvatarName } from '#core/domain/avatar';
import { localeOf, type Locale } from '#core/domain/locale';
import { err, ok, type Result } from '#core/result';
import { EmailAddress } from '#identity/domain/email_address';
import { User } from '#identity/domain/user';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { SessionIdentifier } from '#identity/domain/session_identifier';
import type { Users } from '#types/db';

interface CreateUserPayload {
	id: UserIdentifier;
	name: string;
	email: EmailAddress;
	passwordHash: string | null;
	googleId: string | null;
	emailVerifiedAt: Date | null;
	avatar: AvatarName;
	locale: Locale;
	timeZone: string;
}

export interface EmailAlreadyTakenError {
	type: 'email_already_taken';
}

class InvalidPersistedUserError extends Error {
	constructor(readonly userId: string) {
		super(`User "${userId}" has an invalid persisted email address`);
		this.name = 'InvalidPersistedUserError';
	}
}

@inject()
export class UserRepository {
	constructor(private readonly transactions: TransactionManager) {}

	/**
	 * A taken address skips the insert instead of failing it, which would abort the transaction of the caller.
	 */
	async createUser(payload: CreateUserPayload): Promise<Result<User, EmailAlreadyTakenError>> {
		const record = await this.transactions
			.currentDatabase()
			.insertInto('users')
			.values({
				id: payload.id.toString(),
				name: payload.name,
				email: payload.email.toString(),
				password: payload.passwordHash,
				google_id: payload.googleId,
				email_verified_at: payload.emailVerifiedAt,
				avatar: payload.avatar,
				locale: payload.locale,
				time_zone: payload.timeZone,
			})
			.onConflict((conflict) => conflict.expression(sql`lower(email)`).doNothing())
			.returningAll()
			.executeTakeFirst();

		return record ? ok(this.#toDomain(record)) : err({ type: 'email_already_taken' });
	}

	async findUserByEmail(email: EmailAddress) {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('users')
			.selectAll()
			.where('email', '=', email.toString())
			.executeTakeFirst();

		return record ? this.#toDomain(record) : null;
	}

	async findUserByGoogleId(googleId: string) {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('users')
			.selectAll()
			.where('google_id', '=', googleId)
			.executeTakeFirst();

		return record ? this.#toDomain(record) : null;
	}

	async findUserById(id: UserIdentifier) {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('users')
			.selectAll()
			.where('id', '=', id.toString())
			.executeTakeFirst();

		return record ? this.#toDomain(record) : null;
	}

	async findUserBySession(sessionId: SessionIdentifier, oldestUse: Date) {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('sessions')
			.innerJoin('users', 'users.id', 'sessions.user_id')
			.selectAll('users')
			.select('sessions.last_used_at')
			.where('sessions.id', '=', sessionId.toString())
			.where('sessions.last_used_at', '>', oldestUse)
			.executeTakeFirst();

		return record ? { user: this.#toDomain(record), lastUsedAt: record.last_used_at } : null;
	}

	/**
	 * The lock lets through a new row that refers to the account, or an operation holding a household would wait for one
	 * waiting for it.
	 */
	async lockUserById(id: UserIdentifier) {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('users')
			.selectAll()
			.where('id', '=', id.toString())
			.forNoKeyUpdate()
			.executeTakeFirst();

		return record ? this.#toDomain(record) : null;
	}

	/**
	 * Null too when the account leaves this address while its lock is awaited.
	 */
	async lockUserByEmail(email: EmailAddress) {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('users')
			.selectAll()
			.where('email', '=', email.toString())
			.forNoKeyUpdate()
			.executeTakeFirst();

		return record ? this.#toDomain(record) : null;
	}

	/**
	 * Confirming the link sent to a new address is what makes the change effective.
	 */
	async markEmailVerified(id: UserIdentifier, email: EmailAddress, verifiedAt: Date) {
		const record = await this.transactions
			.currentDatabase()
			.updateTable('users')
			.set({ email: email.toString(), email_verified_at: verifiedAt, updated_at: verifiedAt })
			.where('id', '=', id.toString())
			.returningAll()
			.executeTakeFirstOrThrow();

		return this.#toDomain(record);
	}

	async updateProfile(id: UserIdentifier, profile: { name: string; locale: Locale; timeZone: string }) {
		await this.transactions
			.currentDatabase()
			.updateTable('users')
			.set({
				name: profile.name,
				locale: profile.locale,
				time_zone: profile.timeZone,
				updated_at: new Date(),
			})
			.where('id', '=', id.toString())
			.execute();
	}

	async updateAvatar(id: UserIdentifier, avatar: AvatarName) {
		await this.transactions
			.currentDatabase()
			.updateTable('users')
			.set({ avatar, updated_at: new Date() })
			.where('id', '=', id.toString())
			.execute();
	}

	/**
	 * Only the first time counts.
	 */
	async markWelcomed(id: UserIdentifier, welcomedAt: Date) {
		await this.transactions
			.currentDatabase()
			.updateTable('users')
			.set({ welcomed_at: welcomedAt, updated_at: welcomedAt })
			.where('id', '=', id.toString())
			.where('welcomed_at', 'is', null)
			.execute();
	}

	async updatePassword(id: UserIdentifier, passwordHash: string) {
		const record = await this.transactions
			.currentDatabase()
			.updateTable('users')
			.set({ password: passwordHash, updated_at: new Date() })
			.where('id', '=', id.toString())
			.returningAll()
			.executeTakeFirstOrThrow();

		return this.#toDomain(record);
	}

	async updateGoogleId(id: UserIdentifier, googleId: string | null) {
		const record = await this.transactions
			.currentDatabase()
			.updateTable('users')
			.set({ google_id: googleId, updated_at: new Date() })
			.where('id', '=', id.toString())
			.returningAll()
			.executeTakeFirstOrThrow();

		return this.#toDomain(record);
	}

	async deleteUser(id: UserIdentifier) {
		const record = await this.transactions
			.currentDatabase()
			.deleteFrom('users')
			.where('id', '=', id.toString())
			.returning('created_at')
			.executeTakeFirstOrThrow();

		return record.created_at;
	}

	#toDomain(record: Selectable<Users>) {
		const email = EmailAddress.create(record.email);

		if (!email.ok) {
			throw new InvalidPersistedUserError(record.id);
		}

		return User.create({
			id: UserIdentifier.fromString(record.id),
			name: record.name,
			email: email.value,
			passwordHash: record.password,
			googleId: record.google_id,
			emailVerifiedAt: record.email_verified_at,
			avatar: avatarOf(record.avatar),
			locale: localeOf(record.locale),
			timeZone: record.time_zone,
			welcomedAt: record.welcomed_at,
		});
	}
}
