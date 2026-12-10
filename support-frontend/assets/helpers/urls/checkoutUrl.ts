import type { SupportRegionId } from '@modules/internationalisation/countryGroup';
import type { TierProductAndRatePlanKey } from 'helpers/productCatalog';

type TierProductUrlParams = {
	tierProductAndRatePlan: TierProductAndRatePlanKey;
	contribution?: number;
	promoCode?: string;
};

export function buildCheckoutUrl(
	supportRegionId: SupportRegionId,
	params: TierProductUrlParams,
): string {
	const { productKey, ratePlanKey } = params.tierProductAndRatePlan;
	const urlParams = new URLSearchParams({
		product: productKey,
		ratePlan: ratePlanKey,
	});

	if (productKey === 'Contribution' && params.contribution) {
		urlParams.set('contribution', String(params.contribution));
	}

	if (params.promoCode) {
		urlParams.set('promoCode', params.promoCode);
	}

	return `/${supportRegionId}/checkout?${urlParams.toString()}`;
}
