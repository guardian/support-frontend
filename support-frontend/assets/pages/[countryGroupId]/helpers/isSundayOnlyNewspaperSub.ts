import type { ProductKey } from '@modules/product-catalog/productCatalog';
import type { ActiveRatePlanKey } from 'helpers/productCatalog';

/** @deprecated isSundayOnlyNewspaperSub will be deprecated, use isObserverProduct from productMatchers instead */
export const isSundayOnlyNewspaperSub = (
	productKey: ProductKey,
	ratePlanKey: ActiveRatePlanKey,
): boolean =>
	['HomeDelivery', 'SubscriptionCard'].includes(productKey) &&
	ratePlanKey === 'Sunday';

export const isPaperPlusSub = (
	productKey: ProductKey,
	ratePlanKey: ActiveRatePlanKey,
): boolean =>
	['HomeDelivery', 'SubscriptionCard'].includes(productKey) &&
	ratePlanKey.endsWith('Plus');
