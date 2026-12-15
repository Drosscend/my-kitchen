import emitter from '@adonisjs/core/services/emitter'

const PushAccountAlert = () => import('#app/notifications/listeners/push_account_alert')

emitter.on('account:alert', [PushAccountAlert, 'handle'])
