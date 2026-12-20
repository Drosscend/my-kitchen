import router from '@adonisjs/core/services/router'
import { SECTION_PATTERN } from '#app/households/sections'
import { middleware } from '#start/kernel'

const OpenSectionController = () => import('#app/households/controllers/open_section_controller')

/**
 * The short addresses of the sections, such as /inventory, open them in
 * the household the device remembers: the installed app starts there and
 * links that know no household point there.
 */
router
  .get(':section', [OpenSectionController, 'execute'])
  .where('section', SECTION_PATTERN)
  .as('households.section')
  .use([middleware.auth(), middleware.verified(), middleware.household()])
