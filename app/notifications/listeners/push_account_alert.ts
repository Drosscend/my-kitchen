import { inject } from '@adonisjs/core'
import { NotifyDevices } from '#notifications/actions/notify_devices'
import type { AccountAlert } from '#identity/account_alert'

@inject()
export default class PushAccountAlert {
  constructor(private readonly devices: NotifyDevices) {}

  async handle(alert: AccountAlert) {
    await this.devices.execute({
      userId: alert.user.getIdentifier(),
      alert: 'security',
      message: { ...this.#textOf(alert), url: '/account' },
    })
  }

  #textOf(alert: AccountAlert) {
    switch (alert.type) {
      case 'password_changed':
        return {
          title: 'Ton mot de passe a été modifié',
          body: "Si ce n'est pas toi, réinitialise-le tout de suite.",
        }
      case 'email_changed':
        return {
          title: "L'adresse de ton compte a changé",
          body: `Nouvelle adresse : ${alert.user.email}`,
        }
      case 'application_connected':
        return {
          title: `Nouvelle application connectée : ${alert.clientName}`,
          body: "Si ce n'est pas toi, révoque-la depuis ton compte.",
        }
    }
  }
}
