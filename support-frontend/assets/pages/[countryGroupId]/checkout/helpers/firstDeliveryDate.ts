import type { ActiveProductAndRatePlanKey } from 'helpers/productCatalog';
import { getHomeDeliveryDates } from 'pages/paper-subscription-checkout/helpers/homeDeliveryDates';
import { getSubscriptionCardDate } from 'pages/paper-subscription-checkout/helpers/subscriptionCardDate';
import { getFirstWeeklyDeliveryDate } from 'pages/paper-subscription-checkout/helpers/weeklyDeliveryDate';

export const getFirstDeliveryDate = ({
	productKey,
	ratePlanKey,
}: ActiveProductAndRatePlanKey): Date | undefined => {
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
			return getHomeDeliveryDates(Date.now(), ratePlanKey)[0];
		case 'SubscriptionCard': {
			return getSubscriptionCardDate(Date.now(), ratePlanKey);
		}
		default:
			return undefined;
	}
};
