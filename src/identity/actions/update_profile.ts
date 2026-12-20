import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import { validateFirstName, type InvalidFirstNameError } from '#identity/domain/user'
import { UserRepository } from '#identity/repositories/user_repository'
import type { User } from '#identity/domain/user'

export interface UpdateProfileParams {
  user: User
  name: string
}

export type UpdateProfileResult = Result<void, InvalidFirstNameError>

@inject()
export class UpdateProfile {
  constructor(private readonly users: UserRepository) {}

  async execute(params: UpdateProfileParams): Promise<UpdateProfileResult> {
    const name = validateFirstName(params.name)

    if (!name.ok) {
      return err(name.error)
    }

    await this.users.updateName(params.user.getIdentifier(), name.value)
    return ok(undefined)
  }
}
