import { inject } from '@adonisjs/core'
import { DeleteEmptyHouseholds } from '#households/actions/delete_empty_households'

@inject()
export default class DeleteEmptyHouseholdsOfDeletedAccount {
  constructor(private readonly deleteEmptyHouseholds: DeleteEmptyHouseholds) {}

  async handle() {
    await this.deleteEmptyHouseholds.execute()
  }
}
