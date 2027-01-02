import { useRouter } from '@adonisjs/inertia/react';
import { useEffect, useState } from 'react';
import { toast } from '~/components/ui/toast';
import { isAppleMobile } from '~/lib/apple_mobile';
import { useTranslate } from '~/lib/translate';

/**
 * iPhone and iPad only offer push to the app installed on the home screen (`install_app`), not to Safari.
 */
type PushSupport = 'checking' | 'unsupported' | 'install_app' | 'blocked' | 'available';

function initialSupport(): PushSupport {
	if ('serviceWorker' in navigator && 'PushManager' in window) {
		return 'checking';
	}

	return isAppleMobile() ? 'install_app' : 'unsupported';
}

function permissionSupport(): PushSupport {
	return Notification.permission === 'denied' ? 'blocked' : 'available';
}

function addressOf(subscription: PushSubscription) {
	const { keys } = subscription.toJSON();

	return {
		endpoint: subscription.endpoint,
		keys: { p256dh: keys?.p256dh ?? '', auth: keys?.auth ?? '' },
	};
}

export async function heldSubscription() {
	if (!('serviceWorker' in navigator && 'PushManager' in window)) {
		return null;
	}

	const registration = await navigator.serviceWorker.ready;
	const subscription = await registration.pushManager.getSubscription();

	return subscription && addressOf(subscription);
}

/**
 * A browser without a service worker never gets one ready, and a push service out of reach must not keep anybody signed
 * in.
 */
export async function dropSubscription() {
	try {
		const registration = await navigator.serviceWorker?.getRegistration();
		const subscription = await registration?.pushManager?.getSubscription();
		await subscription?.unsubscribe();
	} catch {
		return;
	}
}

export function usePushSubscription() {
	const t = useTranslate();
	const router = useRouter();
	const [support, setSupport] = useState(initialSupport);

	useEffect(() => {
		if (support !== 'checking') {
			return;
		}

		void navigator.serviceWorker.ready.then(() => setSupport(permissionSupport()));
	}, [support]);

	async function notifyThisDevice(vapidPublicKey: string) {
		await Notification.requestPermission();
		setSupport(permissionSupport());

		if (Notification.permission !== 'granted') {
			return;
		}

		const registration = await navigator.serviceWorker.ready;

		// The push service of the browser can be out of reach or turned off, as in Brave.
		const subscription = await registration.pushManager
			.subscribe({ userVisibleOnly: true, applicationServerKey: vapidPublicKey })
			.catch(() => null);

		if (!subscription) {
			toast.error(t('account.notifications.failed'));

			return;
		}

		router.visit(
			{ route: 'account.push_devices.store' },
			{ preserveScroll: true, preserveState: true, data: addressOf(subscription) },
		);
	}

	return {
		support,
		/**
		 * The browser asks only once: after an answer, only its settings change it.
		 */
		isUndecided: support === 'available' && Notification.permission === 'default',
		notifyThisDevice,
	};
}
