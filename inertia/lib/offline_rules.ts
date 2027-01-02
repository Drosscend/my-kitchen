import {
	type HttpRequestConfig,
	type Page as InertiaPage,
	type PageProps,
	type SharedPageProps,
} from '@inertiajs/core';
import { type registry } from '@generated/registry';

export type RouteName = keyof typeof registry.routes;

export type Page = InertiaPage<SharedPageProps>;

/**
 * A write the browser shows before the server knows it. Its identifier also names what it creates, until the server
 * gives that a name of its own.
 */
export interface Gesture {
	id: string;
	route: RouteName;
	params: Record<string, string>;
	method: HttpRequestConfig['method'];
	url: string;
	data: unknown;
}

/**
 * All the offline mode knows of the application.
 */
export interface OfflineRules {
	routes: Record<string, { methods: readonly string[]; pattern: string }>;
	/**
	 * The page that opens without the network: each household has its own.
	 */
	page: RouteName;
	/**
	 * Loads the screen of this page, for its files to be kept too.
	 */
	loadScreen: () => Promise<object>;
	/**
	 * Where a signed out browser ends up: a page without a user may also be a dead link.
	 */
	signInPage: RouteName;
	/**
	 * What a gesture changes in the props of the page, or null when only the server can tell. The server may receive a
	 * gesture twice: one that counts something twice cannot be shown without it.
	 */
	changesOf: (props: PageProps, gesture: Gesture) => (Partial<PageProps> & { flash?: Partial<Page['flash']> }) | null;
	/**
	 * The name the server gave to what a gesture created.
	 */
	nameIn: (props: PageProps, gesture: Gesture) => string | undefined;
	/**
	 * Without a page, the server no longer knows what the gesture was about.
	 */
	refusalIn: (page: Page | null, props: SharedPageProps) => string | undefined;
}

export function pathnameOf(url: string) {
	return new URL(url, window.location.origin).pathname;
}

export class OfflineRoutes {
	readonly #rules: OfflineRules;
	readonly #routes: { name: RouteName; methods: readonly string[]; address: RegExp }[];

	constructor(rules: OfflineRules) {
		this.#rules = rules;

		this.#routes = Object.entries(rules.routes).map(([name, { methods, pattern }]) => ({
			// SAFETY: The keys of the registry are its route names.
			name: name as RouteName,
			methods,
			address: new RegExp(`^${pattern.replaceAll(/:(\w+)/g, '(?<$1>[^/]+)')}$`),
		}));
	}

	find(method: string, url: string) {
		const pathname = pathnameOf(url);

		for (const { name, methods, address } of this.#routes) {
			const match = methods.includes(method.toUpperCase()) && address.exec(pathname);

			if (match) {
				return { name, params: { ...match.groups } };
			}
		}

		return null;
	}

	/**
	 * Where the kept page of the household of another page is, or null outside of a household.
	 */
	keptAddressFrom(url: string) {
		const household = this.find('get', url)?.params.household;

		return household ? this.#rules.routes[this.#rules.page].pattern.replace(':household', household) : null;
	}

	isSignIn(url: string) {
		return pathnameOf(url) === this.#rules.routes[this.#rules.signInPage].pattern;
	}
}
