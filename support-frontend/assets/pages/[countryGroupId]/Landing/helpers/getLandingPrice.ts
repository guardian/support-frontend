import type { SupportRegionId } from '@modules/internationalisation/countryGroup';
import { getCurrencyByCode } from '@modules/internationalisation/currency';
import { BillingPeriod } from '@modules/product/billingPeriod';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import { simpleFormatAmount } from 'helpers/forms/checkouts';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
	getRatePlanForProductAndRatePlanKey,
} from 'helpers/productCatalog';
import {
	getBillingPeriodNoun,
	toRegularBillingPeriod,
} from 'helpers/productPrice/billingPeriods';
import {
	getPromotionDiscountedPeriods,
	getPromotionDiscountedPrice,
} from 'helpers/productPrice/promotionPricing';
import { logException } from 'helpers/utilities/logger';
import { getSupportRegionIdConfig } from 'pages/supportRegionConfig';

export function getLandingPrice({
	supportRegionId,
	productKey,
	ratePlanKey,
	ratePlan,
	promotion,
}: {
	supportRegionId: SupportRegionId;
	productKey: ActiveProductKey;
	ratePlanKey: ActiveRatePlanKey;
	ratePlan: NonNullable<ReturnType<typeof getRatePlanForProductAndRatePlanKey>>;
	promotion?: PromoWithCatalogInformation;
}) {
	const { currencyKey } = getSupportRegionIdConfig(supportRegionId);
	const price = ratePlan.pricing[currencyKey];
	if (price === undefined) {
		const message = `Price not found in product catalog. Product: ${productKey}. Rate Plan: ${ratePlanKey}. Currency: ${currencyKey}`;
		logException(message);
		throw new Error(message);
	}

	const billingPeriod =
		toRegularBillingPeriod(ratePlan.billingPeriod) ?? BillingPeriod.Monthly;
	const periodNoun = getBillingPeriodNoun(billingPeriod);
	const currency = getCurrencyByCode(currencyKey);
	const fullPriceWithCurrency = simpleFormatAmount(currency, price);
	const discountedPrice = promotion
		? getPromotionDiscountedPrice(promotion, price, billingPeriod)
		: price;
	const discountPriceWithCurrency =
		discountedPrice !== price
			? simpleFormatAmount(currency, discountedPrice)
			: undefined;
	const discountedPeriods = promotion
		? getPromotionDiscountedPeriods(promotion, billingPeriod)
		: 0;
	const promoDuration = discountedPeriods
		? discountedPeriods === 1
			? `the first ${periodNoun}`
			: `${discountedPeriods} ${periodNoun}s`
		: undefined;
	const discountSummaryCopy =
		discountPriceWithCurrency && promoDuration
			? `${discountPriceWithCurrency}/${periodNoun} for ${promoDuration}, then ${fullPriceWithCurrency}/${periodNoun}`
			: undefined;

	return {
		fullPriceWithCurrency,
		discountPriceWithCurrency,
		periodNoun,
		discountSummaryCopy,
	};
}
