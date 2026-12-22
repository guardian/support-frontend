import type {
	ProductAndRatePlanKey,
	ProductKey,
} from '@modules/product-catalog/productCatalog';
import { getCustomerFacingName } from '@modules/product-catalog/productCatalog';
import { parseProductAndRatePlanKey } from 'helpers/parseProductAndRatePlanKey';
import {
	getRatePlanDescription,
	legacyPaperRatePlanDisplayNames,
} from 'helpers/productCatalog';

/** The catalog product key of the first matching rate plan, used to branch UI by product. */
export function getProductKey(
	catalogRatePlans: ProductAndRatePlanKey[],
): ProductKey | undefined {
	return catalogRatePlans[0]?.productKey;
}

/** A promotion is treated as gift-only if every matching rate plan is a gift rate plan. */
export function isGiftPromotion(
	catalogRatePlans: ProductAndRatePlanKey[],
): boolean {
	return (
		catalogRatePlans.length > 0 &&
		catalogRatePlans.every(({ productRatePlanKey }) =>
			productRatePlanKey.includes('Gift'),
		)
	);
}

/**
 * Rate-plan display names are only curated for active rate plans, plus some
 * legacy paper ones.
 */
function getRatePlanDisplayName({
	productKey,
	productRatePlanKey,
}: ProductAndRatePlanKey): string | undefined {
	const productAndRatePlan = parseProductAndRatePlanKey(
		productKey,
		productRatePlanKey,
	);
	if (!productAndRatePlan) {
		return legacyPaperRatePlanDisplayNames[productRatePlanKey];
	}
	if (productAndRatePlan.productKey === 'OneTimeContribution') {
		return undefined;
	}
	return getRatePlanDescription(productAndRatePlan).displayName;
}

/** Human-readable "<product>, <rate plan>" labels for the "Applies to products:" list. */
export function getProductRatePlanDescriptions(
	catalogRatePlans: ProductAndRatePlanKey[],
): string[] {
	return catalogRatePlans.map((productAndRatePlanKey) => {
		const { productKey, productRatePlanKey } = productAndRatePlanKey;
		const label = getCustomerFacingName(productKey);
		const ratePlanDisplayName = getRatePlanDisplayName(productAndRatePlanKey);

		return `${label}, ${ratePlanDisplayName ?? productRatePlanKey}`;
	});
}
