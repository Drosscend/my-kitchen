import { inject } from '@adonisjs/core'
import emitter from '@adonisjs/core/services/emitter'
import mail from '@adonisjs/mail/services/main'
import PasswordChangedMail from '#identity/mails/password_changed_mail'
import { EmailVerificationTokenRepository } from '#identity/repositories/email_verification_token_repository'
import { PasswordResetTokenRepository } from '#identity/repositories/password_reset_token_repository'
import { UserRepository } from '#identity/repositories/user_repository'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { User } from '#identity/domain/user'
import type { UserIdentifier } from '#identity/domain/user_identifier'

/**
 * Replaces a password, whether changed or reset. A reset link or an address
 * change requested before must not undo it.
 */
@inject()
export class PasswordWriter {
  constructor(
    private readonly users: UserRepository,
    private readonly resetTokens: PasswordResetTokenRepository,
    private readonly verificationTokens: EmailVerificationTokenRepository,
    private readonly transactions: TransactionManager
  ) {}

  async replace(userId: UserIdentifier, passwordHash: string) {
    return this.transactions.run(async () => {
      const user = await this.users.updatePassword(userId, passwordHash)
      await this.resetTokens.deleteForUser(userId)
      await this.verificationTokens.deleteAddressChangesForUser(userId, user.emailAddress)
      return user
    })
  }

  /**
   * Once committed, the owner hears of it by mail and on their devices.
   */
  async announce(user: User) {
    await mail.sendLater(new PasswordChangedMail(user.email, new Date()))
    await emitter.emit('account:alert', { type: 'password_changed', user })
  }
}
