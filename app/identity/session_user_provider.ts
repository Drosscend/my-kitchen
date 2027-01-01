import { symbols } from '@adonisjs/auth';
import { inject } from '@adonisjs/core';
import { HttpContext } from '@adonisjs/core/http';
import { OpenSession } from '#identity/actions/open_session';
import { ResumeSession } from '#identity/actions/resume_session';
import type { User } from '#identity/domain/user';
import type { SessionGuardUser, SessionUserProviderContract } from '@adonisjs/auth/types/session';
import type { ApplicationService } from '@adonisjs/core/types';

/**
 * What the guard keeps in the cookie is the identifier of a row of `sessions`, not of the account: deleting the row
 * signs the device out.
 */
@inject()
class SessionKyselyUserProvider implements SessionUserProviderContract<User> {
	declare [symbols.PROVIDER_REAL_USER]: User;

	constructor(
		private readonly openSession: OpenSession,
		private readonly resumeSession: ResumeSession,
	) {}

	async createUserForGuard(user: User): Promise<SessionGuardUser<User>> {
		const sessionId = await this.openSession.execute(user, {
			userAgent: HttpContext.get()?.request.header('user-agent'),
		});

		return { getId: () => sessionId, getOriginal: () => user };
	}

	async findById(sessionId: string) {
		const user = await this.resumeSession.execute({ sessionId });

		return user && { getId: () => sessionId, getOriginal: () => user };
	}
}

export function makeSessionKyselyUserProvider(app: ApplicationService) {
	return app.container.make(SessionKyselyUserProvider);
}
