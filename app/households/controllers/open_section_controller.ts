import { SECTION_ROUTES, type Section } from '#app/households/sections'
import type { HttpContext } from '@adonisjs/core/http'

export default class OpenSectionController {
  execute({ params, householdId, response }: HttpContext) {
    const section: Section = params.section

    return response
      .redirect()
      .withQs()
      .toRoute(SECTION_ROUTES[section], { household: householdId.toString() })
  }
}
