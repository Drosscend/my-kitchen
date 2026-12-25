import { useEffect, useState } from 'react';
import { toast } from '~/components/ui/toast';
import { useTranslate } from '~/lib/translate';

/**
 * iPhone and iPad only offer push to the app installed on the home screen (`install_app`), not to Safari.
 */
type PushSupport = 'checking' | 'unsupported' | 'install_app' | 'blocked' | 'available';

function initialSupport(): PushSupport {
	if ('serviceWorker' in navigator && 'PushManager' in window) {
		return 'checking';
	}

	const appleMobile =
		/iPhone|iPad|iPod/.test(navigator.userAgent) ||
		(navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1);

	return appleMobile ? 'install_app' : 'unsupported';
}

function permissionSupport(): PushSupport {
	return Notification.permission === 'denied' ? 'blocked' : 'available';
}

export function usePushSubscription() {
	const t = useTranslate();
	const [support, setSupport] = useState(initialSupport);
	const [endpoint, setEndpoint] = useState<string | null>(null);

	useEffect(() => {
		if (support !== 'checking') {
			return;
		}

		void navigator.serviceWorker.ready
			.then((registration) => registration.pushManager.getSubscription())
			.then((subscription) => {
				setEndpoint(subscription?.endpoint ?? null);
				setSupport(permissionSupport());
			});
	}, [support]);

	async function subscribe(vapidPublicKey: string) {
		await Notification.requestPermission();
		setSupport(permissionSupport());

		if (Notification.permission !== 'granted') {
			return null;
		}

		const registration = await navigator.serviceWorker.ready;

		// The push service of the browser can be out of reach or turned off, as in Brave.
		const subscription = await registration.pushManager
			.subscribe({ userVisibleOnly: true, applicationServerKey: vapidPublicKey })
			.catch(() => null);

		if (!subscription) {
			toast.error(t('account.notifications.failed'));

			return null;
		}

		const { keys } = subscription.toJSON();
		setEndpoint(subscription.endpoint);

		return {
			endpoint: subscription.endpoint,
			keys: { p256dh: keys?.p256dh ?? '', auth: keys?.auth ?? '' },
		};
	}

	async function unsubscribe() {
		const registration = await navigator.serviceWorker.ready;
		const subscription = await registration.pushManager.getSubscription();
		await subscription?.unsubscribe();
		setEndpoint(null);
	}

	return { support, endpoint, subscribe, unsubscribe };
}
