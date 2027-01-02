import { useHttp } from '@adonisjs/inertia/react';
import { router } from '@inertiajs/react';
import { useEffect, useEffectEvent, useState } from 'react';

const POLL_INTERVAL_MS = 2000;

interface PhoneCode {
	url: string;
	validitySeconds: number;
	expiresAt: number;
}

interface Phone {
	browser: string | null;
	system: string | null;
}

export type PhoneCodeState =
	| { status: 'loading' | 'failed' }
	| { status: 'shown' | 'expired'; code: PhoneCode }
	| { status: 'used'; phone: Phone };

/**
 * A code to sign a phone in, asked for on mount and watched until a phone uses it. Only its delay comes from the server:
 * the clock of a computer may be wrong.
 */
export function usePhoneCode() {
	const creating = useHttp({ route: 'account.phone_code.store' });
	const reading = useHttp({ route: 'account.phone_code.show' });
	const [state, setState] = useState<PhoneCodeState>({ status: 'loading' });
	const shownCode = state.status === 'shown' ? state.code : null;

	async function requestCode(): Promise<PhoneCodeState> {
		try {
			const { url, secondsLeft } = await creating.submit();
			const code = { url, validitySeconds: secondsLeft, expiresAt: Date.now() + secondsLeft * 1000 };

			return { status: 'shown', code };
		} catch {
			return { status: 'failed' };
		}
	}

	async function renew() {
		setState({ status: 'loading' });
		const renewed = await requestCode();
		setState(renewed);
	}

	const requestFirstCode = useEffectEvent(requestCode);
	const readPhone = useEffectEvent(async () => (await reading.submit()).phone);

	useEffect(() => {
		void requestFirstCode().then(setState);
	}, []);

	useEffect(() => {
		if (!shownCode) {
			return;
		}

		const code = shownCode;
		let stopped = false;

		async function poll() {
			// A missed answer is caught up by the next one.
			const phone = await readPhone().catch(() => null);

			if (stopped) {
				return;
			}

			if (phone) {
				setState({ status: 'used', phone });
				// The page behind may list the devices.
				router.reload();
			} else if (Date.now() >= code.expiresAt) {
				setState({ status: 'expired', code });
			} else {
				timeout = setTimeout(poll, POLL_INTERVAL_MS);
			}
		}

		let timeout = setTimeout(poll, POLL_INTERVAL_MS);

		return () => {
			stopped = true;
			clearTimeout(timeout);
		};
	}, [shownCode]);

	return { state, renew };
}
