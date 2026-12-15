import { setDefaultOptions } from 'date-fns'
import { fr } from 'date-fns/locale/fr'

/**
 * Every date-fns import goes through here, on the server as in the browser,
 * so none runs without the French defaults.
 */
setDefaultOptions({ locale: fr })

export * from 'date-fns'
