import { getConsentFor, onConsentChange } from '@guardian/consent-manager';
import type { AppConfig } from 'helpers/globalsAndSwitches/window';
import { logException } from 'helpers/utilities/logger';
import type { MParticleSdk, Purchase } from './mparticleSdk';

type Config = NonNullable<AppConfig['mParticleConversions']>;
type ConversionSource = 'gtm' | 'mparticle';
type ConversionRoute = ConversionSource | 'gtm-pending';
type PendingConversion = {
	config: Config;
	createPurchase: () => Purchase;
	onRouteSelected: (source: ConversionSource) => void;
	orderId?: string;
	route?: ConversionRoute;
	purchase?: Purchase;
};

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
	discardIfNotPermitted = false,
	waitForConsent = false,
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
		if (discardIfNotPermitted) {
			if (waitForConsent) {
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
		conversion.onRouteSelected('gtm');
	} catch {
		pending = undefined;
		logException('mParticle conversion tracking failed');
	}
}

function selectRoute(conversion: PendingConversion): void {
	if (pending !== conversion || conversion.route === 'gtm') {
		return;
	}
	if (conversion.route === 'gtm-pending') {
		if (hasGoogleTagManagerConsent) {
			selectGtmRoute(conversion);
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
		} catch {
			selectGtmRoute(conversion, true, true);
		}
	} else {
		selectGtmRoute(conversion);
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
		initialization ??= sdk.initialize(conversion.config);
		await initialization;
		initialized = true;
		if (!hasConsent) {
			optOut();
			selectGtmRoute(conversion, true);
			return;
		}
		if (pending !== conversion) {
			return;
		}
		sdk.preparePurchase(purchase);
		sdk.setOptOut(false);
		sdk.setConsent(true);
		if (!sdk.hasActiveGoogleAdsKit(purchase)) {
			selectGtmRoute(conversion, true, true);
			return;
		}
		pending = undefined;
		// Once the native event is committed, a thrown error cannot prove it was not sent.
		if (conversion.orderId) {
			routedOrders.add(conversion.orderId);
		}
		conversion.onRouteSelected('mparticle');
		sdk.logPurchase(purchase);
		sdk.upload();
	} catch {
		if (pending === conversion) {
			selectGtmRoute(conversion, true, true);
		}
		logException('mParticle conversion tracking failed');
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
	onRouteSelected: (source: ConversionSource) => void,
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
				const previouslyGranted = hasConsent;
				const hasGoogleConsent = getConsentFor('remarketing', state);
				const hasTcfConsent =
					state.tcfv2?.gdprApplies === true && Boolean(state.tcfv2.tcString);
				hasGoogleTagManagerConsent = getConsentFor('google-tag-manager', state);
				const hasMParticleConsent = getConsentFor('mparticle', state);
				hasConsent =
					!stoppedUntilReload &&
					hasTcfConsent &&
					hasGoogleConsent &&
					hasMParticleConsent;
				if (!hasConsent && previouslyGranted) {
					// The kit caches Google consent separately. Do not resume with a
					// stale cache after withdrawal; a reload starts a fresh lifecycle.
					stoppedUntilReload = true;
					optOut();
					if (pending) {
						selectGtmRoute(pending, true);
					}
				}
				if (pending) {
					selectRoute(pending);
				}
			});
		} catch {
			hasConsent = false;
			logException('mParticle consent unavailable');
			selectGtmRoute(conversion, true);
		}
	}
	if (pending === conversion) {
		selectRoute(conversion);
	}
	void dispatch();
	const useGtmIfNativeIsPending = () => {
		if (conversion.route === 'mparticle') {
			selectGtmRoute(conversion);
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
				selectGtmRoute(conversion, true);
			} else {
				pending = undefined;
			}
		}
	};
}
