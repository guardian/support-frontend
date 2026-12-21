import type { ActiveProductKey } from 'helpers/productCatalog';
import type { PaperRatePlanKey } from 'helpers/productCatalog';
import { getHomeDeliveryDates } from 'pages/paper-subscription-checkout/helpers/homeDeliveryDates';
import { getSubscriptionCardDate } from 'pages/paper-subscription-checkout/helpers/subscriptionCardDate';
import { getFirstWeeklyDeliveryDate } from 'pages/paper-subscription-checkout/helpers/weeklyDeliveryDate';

export const getFirstDeliveryDate = (
	productKey: ActiveProductKey,
	paperRatePlanKey?: PaperRatePlanKey,
): Date | undefined => {
	switch (productKey) {
		case 'GuardianAdLite':
			// shown as first payment date on thankyou
			return new Date();
		case 'GuardianWeeklyDomestic':
		case 'GuardianWeeklyRestOfWorld': {
			return getFirstWeeklyDeliveryDate();
		}
		case 'NationalDelivery':
		case 'HomeDelivery':
			if (paperRatePlanKey === undefined) {
				return undefined;
			}
			return getHomeDeliveryDates(Date.now(), paperRatePlanKey)[0];
		case 'SubscriptionCard': {
			if (paperRatePlanKey === undefined) {
				return undefined;
			}
			return getSubscriptionCardDate(Date.now(), paperRatePlanKey);
		}
		default:
			return undefined;
	}
};
