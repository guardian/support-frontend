import type { ActiveProductKey } from 'helpers/productCatalog';

// NationalDelivery is chosen at checkout based on postcode, so it has no tab of its own
export type PaperLandingProductKey = Extract<
	ActiveProductKey,
	'HomeDelivery' | 'SubscriptionCard'
>;

// The tab hashes appear in external links and tracking IDs, so they keep their original names
const paperLandingTabHash = {
	HomeDelivery: 'HomeDelivery',
	SubscriptionCard: 'Collection',
} as const satisfies Record<PaperLandingProductKey, string>;

export type PaperLandingTabHash =
	(typeof paperLandingTabHash)[PaperLandingProductKey];

export const getPaperLandingTabHash = (
	productKey: PaperLandingProductKey,
): PaperLandingTabHash => paperLandingTabHash[productKey];

export const getPaperLandingProductKeyFromHash = (
	hash: string,
): PaperLandingProductKey =>
	hash === paperLandingTabHash.HomeDelivery
		? 'HomeDelivery'
		: 'SubscriptionCard';

export const getPaperLandingProductKey = (
	productKey: ActiveProductKey,
): PaperLandingProductKey | undefined => {
	switch (productKey) {
		case 'HomeDelivery':
		case 'NationalDelivery':
			return 'HomeDelivery';
		case 'SubscriptionCard':
			return 'SubscriptionCard';
		default:
			return undefined;
	}
};
