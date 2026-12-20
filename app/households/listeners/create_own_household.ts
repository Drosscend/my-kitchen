import { inject } from '@adonisjs/core'
import { CreateHousehold } from '#households/actions/create_household'
import type { AccountCreated } from '#identity/account_lifecycle'

@inject()
export default class CreateOwnHousehold {
  constructor(private readonly createHousehold: CreateHousehold) {}

  async handle({ user }: AccountCreated) {
    await this.createHousehold.execute({ creator: user })
  }
}
