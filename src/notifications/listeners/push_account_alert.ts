import { inject } from '@adonisjs/core';
import { NotifyDevices } from '#notifications/actions/notify_devices';
import type { User } from '#identity/domain/user';
import type { AccountAlert, AccountChange } from '#identity/events/account_alert';

@inject()
export default class PushAccountAlert {
	constructor(private readonly devices: NotifyDevices) {}

	async handle({ user, change }: AccountAlert) {
		await this.devices.execute({
			userId: user.getIdentifier(),
			alert: 'security',
			message: { ...this.#textOf(user, change), url: '/account' },
		});
	}

	#textOf(user: User, change: AccountChange) {
		switch (change.type) {
			case 'password_changed':
				return {
					title: 'Ton mot de passe a été modifié',
					body: "Si ce n'est pas toi, réinitialise-le tout de suite.",
				};
			case 'email_changed':
				return {
					title: "L'adresse de ton compte a changé",
					body: `Nouvelle adresse : ${user.email}`,
				};
			case 'google_linked':
				return {
					title: 'Un compte Google est lié à ton compte',
					body: "Si ce n'est pas toi, délie-le, puis change ton mot de passe.",
				};
			case 'google_unlinked':
				return {
					title: 'Ton compte Google est délié',
					body: "Si ce n'est pas toi, change ton mot de passe tout de suite.",
				};
			case 'application_connected':
				return {
					title: `Nouvelle application connectée : ${change.clientName}`,
					body: "Si ce n'est pas toi, révoque-la depuis ton compte.",
				};
		}
	}
}
