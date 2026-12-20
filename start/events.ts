import emitter from '@adonisjs/core/services/emitter'

const PushAccountAlert = () => import('#app/notifications/listeners/push_account_alert')
const PushCookingStarted = () => import('#app/notifications/listeners/push_cooking_started')

emitter.on('account:alert', [PushAccountAlert, 'handle'])
emitter.on('cooking:started', [PushCookingStarted, 'handle'])
