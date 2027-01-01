export interface Device {
	browser: string | null;
	system: string | null;
}

const BROWSERS = [
	['Edg/', 'Edge'],
	['SamsungBrowser/', 'Samsung Internet'],
	['Firefox/', 'Firefox'],
	['FxiOS/', 'Firefox'],
	['CriOS/', 'Chrome'],
	['Chrome/', 'Chrome'],
	['Safari/', 'Safari'],
];

const SYSTEMS = [
	['iPhone', 'iPhone'],
	['iPad', 'iPad'],
	['Android', 'Android'],
	['Windows', 'Windows'],
	['Mac OS X', 'macOS'],
	['Linux', 'Linux'],
];

/**
 * The order matters: Edge and Samsung Internet also claim to be Chrome, and Chrome to be Safari.
 */
export function deviceOf(userAgent: string): Device {
	const nameIn = (names: string[][]) => names.find(([token]) => userAgent.includes(token))?.[1] ?? null;

	return { browser: nameIn(BROWSERS), system: nameIn(SYSTEMS) };
}

export type DeviceKind = 'phone' | 'tablet' | 'computer';

export function deviceKindOf(system: string | null): DeviceKind {
	if (system === 'iPad') {
		return 'tablet';
	}

	return system === 'iPhone' || system === 'Android' ? 'phone' : 'computer';
}
