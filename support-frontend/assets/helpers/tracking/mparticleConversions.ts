import { getConsentFor, onConsentChange } from '@guardian/consent-manager';
import type { AppConfig } from 'helpers/globalsAndSwitches/window';
import { logException } from 'helpers/utilities/logger';
import type { ConversionRouteReason } from './googleTagManager';
import type { MParticleSdk, Purchase } from './mparticleSdk';

type Config = NonNullable<AppConfig['mParticleConversions']>;
type ConversionSource = 'gtm' | 'mparticle';
type ConversionRoute = ConversionSource | 'gtm-pending';
type PendingConversion = {
	config: Config;
	createPurchase: () => Purchase;
	onRouteSelected: (
		source: ConversionSource,
		reason: ConversionRouteReason,
	) => void;
	orderId?: string;
	route?: ConversionRoute;
	routeReason?: ConversionRouteReason;
	purchase?: Purchase;
};

type GtmRouteOptions = {
	discardIfNotPermitted?: boolean;
	waitForConsent?: boolean;
};

type DispatchPhase =
	| 'load-sdk'
	| 'initialize-sdk'
	| 'prepare-purchase'
	| 'set-consent'
	| 'check-google-ads-kit'
	| 'notify-mparticle-route'
	| 'log-purchase'
	| 'upload';

function errorType(error: unknown): string {
	return error instanceof Error ? error.name : typeof error;
}

function notifyRouteSelected(
	conversion: PendingConversion,
	source: ConversionSource,
	reason: ConversionRouteReason,
): void {
	conversion.routeReason = reason;
	conversion.onRouteSelected(source, reason);
}

function reasonForDispatchFailure(phase: DispatchPhase): ConversionRouteReason {
	switch (phase) {
		case 'load-sdk':
			return 'mparticle-sdk-load-failed';
		case 'initialize-sdk':
			return 'mparticle-sdk-initialization-failed';
		case 'prepare-purchase':
			return 'mparticle-purchase-preparation-failed';
		case 'set-consent':
			return 'mparticle-consent-setup-failed';
		case 'check-google-ads-kit':
			return 'google-ads-kit-check-failed';
		case 'notify-mparticle-route':
			return 'mparticle-route-notification-failed';
		case 'log-purchase':
			return 'mparticle-log-purchase-failed';
		case 'upload':
			return 'mparticle-upload-failed';
		default: {
			const _exhaustive: never = phase;
			return _exhaustive;
		}
	}
}

export function canUseMParticleConversions(
	enabled: boolean,
	config: AppConfig['mParticleConversions'],
): boolean {
	return enabled && Boolean(config?.apiKey.trim());
}

let observingConsent = false;
let hasConsent = false;
let hasGoogleTagManagerConsent = false;
let stoppedUntilReload = false;
let pending: PendingConversion | undefined;
let processing = false;
let sdk: MParticleSdk | undefined;
let initialization: Promise<void> | undefined;
let initialized = false;
const routedOrders = new Set<string>();

function isCurrent(conversion: PendingConversion): boolean {
	return (
		hasConsent && pending === conversion && conversion.route === 'mparticle'
	);
}

function selectGtmRoute(
	conversion: PendingConversion,
	reason: ConversionRouteReason,
	options: GtmRouteOptions = {},
): void {
	if (pending !== conversion) {
		return;
	}
	const orderId = conversion.orderId ?? conversion.purchase?.orderId;
	if (orderId && routedOrders.has(orderId)) {
		pending = undefined;
		return;
	}
	if (!hasGoogleTagManagerConsent) {
		conversion.routeReason = reason;
		if (options.discardIfNotPermitted) {
			if (options.waitForConsent) {
				conversion.route = 'gtm-pending';
			} else {
				pending = undefined;
			}
		}
		return;
	}
	try {
		conversion.route = 'gtm';
		pending = undefined;
		if (orderId) {
			routedOrders.add(orderId);
		}
		notifyRouteSelected(conversion, 'gtm', reason);
	} catch (error) {
		pending = undefined;
		logException('mParticle conversion tracking failed', {
			phase: 'notify-gtm-fallback',
			errorType: errorType(error),
			route: conversion.route ?? 'unselected',
			routeReason: conversion.routeReason,
		});
	}
}

function selectRoute(conversion: PendingConversion): void {
	if (pending !== conversion || conversion.route === 'gtm') {
		return;
	}
	if (conversion.route === 'gtm-pending') {
		if (hasGoogleTagManagerConsent) {
			selectGtmRoute(
				conversion,
				conversion.routeReason ?? 'consent-requirements-not-met',
			);
		}
		return;
	}
	if (hasConsent && !stoppedUntilReload) {
		if (conversion.route === 'mparticle') {
			return;
		}
		try {
			if (conversion.orderId && routedOrders.has(conversion.orderId)) {
				pending = undefined;
				return;
			}
			const purchase = conversion.createPurchase();
			if (routedOrders.has(purchase.orderId)) {
				pending = undefined;
				return;
			}
			conversion.orderId ??= purchase.orderId;
			conversion.purchase = purchase;
			conversion.route = 'mparticle';
			void dispatch();
		} catch (error) {
			logException('mParticle conversion tracking failed', {
				phase: 'create-purchase-data',
				errorType: errorType(error),
			});
			selectGtmRoute(conversion, 'purchase-data-creation-failed', {
				discardIfNotPermitted: true,
				waitForConsent: true,
			});
		}
	} else {
		selectGtmRoute(conversion, 'consent-requirements-not-met');
	}
}

function optOut(): void {
	if (initialization) {
		sdk?.setOptOut(true);
	}
	if (initialized && sdk) {
		sdk.setConsent(false);
	}
}

function stopMParticleUntilReload(): void {
	stoppedUntilReload = true;
	try {
		optOut();
	} catch (error) {
		logException('mParticle consent revocation failed', {
			phase: 'opt-out',
			errorType: errorType(error),
		});
	}
}

async function dispatch(): Promise<void> {
	if (processing || !pending) {
		return;
	}
	const conversion = pending;
	if (!isCurrent(conversion)) {
		return;
	}
	const purchase = conversion.purchase;
	if (!purchase) {
		pending = undefined;
		return;
	}
	if (conversion.orderId && routedOrders.has(conversion.orderId)) {
		pending = undefined;
		return;
	}
	processing = true;
	let phase: DispatchPhase = 'load-sdk';
	try {
		if (!sdk) {
			const { loadMParticleSdk } = await import('./mparticleSdk');
			if (!isCurrent(conversion)) {
				return;
			}
			sdk = await loadMParticleSdk();
		}
		if (!isCurrent(conversion)) {
			return;
		}
		// The Google tag reads the individual signals from Sourcepoint's TCF state.
		window.gtag_enable_tcf_support = true;
		phase = 'initialize-sdk';
		initialization ??= sdk.initialize(conversion.config);
		await initialization;
		initialized = true;
		if (!hasConsent) {
			optOut();
			selectGtmRoute(conversion, 'consent-requirements-not-met', {
				discardIfNotPermitted: true,
			});
			return;
		}
		if (pending !== conversion) {
			return;
		}
		phase = 'prepare-purchase';
		sdk.preparePurchase(purchase);
		phase = 'set-consent';
		sdk.setOptOut(false);
		sdk.setConsent(true);
		phase = 'check-google-ads-kit';
		if (!sdk.hasSingleActiveGoogleAdsKit()) {
			selectGtmRoute(conversion, 'google-ads-kit-unavailable', {
				discardIfNotPermitted: true,
				waitForConsent: true,
			});
			return;
		}
		pending = undefined;
		// Once the native event is committed, a thrown error cannot prove it was not sent.
		if (conversion.orderId) {
			routedOrders.add(conversion.orderId);
		}
		phase = 'notify-mparticle-route';
		notifyRouteSelected(conversion, 'mparticle', 'mparticle-selected');
		phase = 'log-purchase';
		sdk.logPurchase(purchase);
		phase = 'upload';
		sdk.upload();
	} catch (error) {
		if (pending === conversion) {
			selectGtmRoute(conversion, reasonForDispatchFailure(phase), {
				discardIfNotPermitted: true,
				waitForConsent: true,
			});
		}
		logException('mParticle conversion tracking failed', {
			phase,
			errorType: errorType(error),
			route: conversion.route ?? 'unselected',
			routeReason: conversion.routeReason,
		});
	} finally {
		processing = false;
		if (pending && pending !== conversion) {
			void dispatch();
		}
	}
}

export function trackMParticleConversion(
	config: Config,
	createPurchase: () => Purchase,
	onRouteSelected: (
		source: ConversionSource,
		reason: ConversionRouteReason,
	) => void,
	orderId?: string,
): () => void {
	const conversion: PendingConversion = {
		config,
		createPurchase,
		onRouteSelected,
		orderId,
	};
	pending = conversion;
	if (!observingConsent) {
		observingConsent = true;
		try {
			onConsentChange((state) => {
				try {
					const previouslyGranted = hasConsent;
					const hasGoogleConsent = getConsentFor('remarketing', state);
					const hasTcfConsent =
						state.tcfv2?.gdprApplies === true && Boolean(state.tcfv2.tcString);
					hasGoogleTagManagerConsent = getConsentFor(
						'google-tag-manager',
						state,
					);
					const hasMParticleConsent = getConsentFor('mparticle', state);
					hasConsent =
						!stoppedUntilReload &&
						hasTcfConsent &&
						hasGoogleConsent &&
						hasMParticleConsent;
					if (!hasConsent && previouslyGranted) {
						// The kit caches Google consent separately. Do not resume with a
						// stale cache after withdrawal; a reload starts a fresh lifecycle.
						stopMParticleUntilReload();
						if (pending) {
							selectGtmRoute(pending, 'consent-requirements-not-met', {
								discardIfNotPermitted: true,
							});
						}
					}
					if (pending) {
						selectRoute(pending);
					}
				} catch (error) {
					const previouslyGranted = hasConsent;
					hasConsent = false;
					hasGoogleTagManagerConsent = false;
					if (previouslyGranted) {
						stopMParticleUntilReload();
					}
					logException('mParticle consent unavailable', {
						phase: 'read-consent-state',
						errorType: errorType(error),
					});
					if (pending) {
						selectGtmRoute(pending, 'consent-listener-failed', {
							discardIfNotPermitted: true,
						});
					}
				}
			});
		} catch (error) {
			hasConsent = false;
			logException('mParticle consent unavailable', {
				phase: 'register-consent-listener',
				errorType: errorType(error),
			});
			selectGtmRoute(conversion, 'consent-listener-failed', {
				discardIfNotPermitted: true,
			});
		}
	}
	if (pending === conversion) {
		selectRoute(conversion);
	}
	void dispatch();
	const useGtmIfNativeIsPending = () => {
		if (conversion.route === 'mparticle') {
			selectGtmRoute(conversion, 'page-exit-before-mparticle-dispatch');
		}
	};
	const onVisibilityChange = () => {
		if (document.visibilityState === 'hidden') {
			useGtmIfNativeIsPending();
		}
	};
	document.addEventListener('visibilitychange', onVisibilityChange);
	window.addEventListener('pagehide', useGtmIfNativeIsPending);
	return () => {
		document.removeEventListener('visibilitychange', onVisibilityChange);
		window.removeEventListener('pagehide', useGtmIfNativeIsPending);
		if (pending === conversion) {
			if (conversion.route === 'mparticle') {
				selectGtmRoute(conversion, 'page-exit-before-mparticle-dispatch', {
					discardIfNotPermitted: true,
				});
			} else {
				pending = undefined;
			}
		}
	};
}
