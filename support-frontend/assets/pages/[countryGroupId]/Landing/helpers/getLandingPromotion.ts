import type { CountryCode } from '@modules/internationalisation/country';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import type { ActiveProductAndRatePlanKey } from 'helpers/productCatalog';
import { getAppliedPromotion } from 'helpers/productPrice/appliedPromotion';

export function getLandingPromotion(
	promoCodes: string[],
	country: CountryCode,
	{ productKey, ratePlanKey }: ActiveProductAndRatePlanKey,
): PromoWithCatalogInformation | undefined {
	const promotions = window.guardian.promotions ?? [];
	const eligibleLandingPromotions = promoCodes.flatMap((code) =>
		promotions.filter(
			(promotion) =>
				promotion.promoCode === code &&
				promotion.appliesTo.countries.includes(country),
		),
	);
	return (
		getAppliedPromotion(eligibleLandingPromotions, productKey, ratePlanKey) ??
		getAppliedPromotion(promotions, productKey, ratePlanKey)
	);
}
