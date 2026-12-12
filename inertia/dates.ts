import { setDefaultOptions } from 'date-fns'
import { fr } from 'date-fns/locale/fr'

/**
 * Every date-fns import goes through here, so none runs without the French
 * defaults. `src/shared/dates.ts` does the same for the server.
 */
setDefaultOptions({ locale: fr })

export * from 'date-fns'
