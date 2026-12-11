import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import type { TierProductAndRatePlanKey } from 'helpers/productCatalog';
import { getAppliedPromotion } from 'helpers/productPrice/appliedPromotion';
import { getQueryParameter } from 'helpers/urls/url';

export function getTierCardPromotion(
	tierProductAndRatePlan: TierProductAndRatePlanKey,
): PromoWithCatalogInformation | undefined {
	return getAppliedPromotion(
		window.guardian.promotions ?? [],
		tierProductAndRatePlan.productKey,
		tierProductAndRatePlan.ratePlanKey,
		getQueryParameter('promoCode'),
	);
}
