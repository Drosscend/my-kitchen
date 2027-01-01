import { useTranslate } from '~/lib/translate';

export function useDeviceName() {
	const t = useTranslate();

	return ({ browser, system }: { browser: string | null; system: string | null }) => {
		const name = browser ?? t('account.unknown_browser');

		return system ? t('account.device', { browser: name, system }) : name;
	};
}
