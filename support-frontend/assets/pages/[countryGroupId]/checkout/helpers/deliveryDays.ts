import type { ActiveProductKey } from 'helpers/productCatalog';
import type { ActivePaperProductOptions } from 'helpers/productCatalogToProductOption';
import {
	getDeliveryDays,
	getNextDeliveryDay,
	numberOfWeeksWeDeliverTo,
} from 'helpers/subscriptionsForms/deliveryDays';
import { formatMachineDate } from 'helpers/utilities/dateConversions';
import { getHomeDeliveryDays } from 'pages/paper-subscription-checkout/helpers/homeDeliveryDays';
import { getPaymentStartDate } from 'pages/paper-subscription-checkout/helpers/subsCardDays';

const extraDelayCutoffWeekday = 3;
const normalDelayWeeks = 1;
const extraDelayWeeks = 2;

const addDays = (date: Date, days: number): Date => {
	const result = new Date(date);
	result.setDate(result.getDate() + days);
	return result;
};

const getWeeklyDays = (testDate?: number): Date[] => {
	const now = new Date(testDate ?? new Date().getTime());
	const currentWeekday = now.getDay();

	const isChrismassy = (d: Date) => d.getDate() === 27 && d.getMonth() === 11;

	const weeksToAdd =
		currentWeekday > extraDelayCutoffWeekday || currentWeekday === 0 // Sunday is considered the last day of the week
			? extraDelayWeeks
			: normalDelayWeeks;
	const allDeliveryDays = getDeliveryDays(
		now.getTime(),
		5,
		numberOfWeeksWeDeliverTo + weeksToAdd,
	);
	const nonChrismassy = allDeliveryDays.filter((d) => !isChrismassy(d));

	if (allDeliveryDays.length > nonChrismassy.length) {
		const lastNonChrismassy = nonChrismassy[nonChrismassy.length - 1];
		if (lastNonChrismassy) {
			nonChrismassy.push(getNextDeliveryDay(lastNonChrismassy));
		}
	}

	const publicationDays = nonChrismassy.splice(weeksToAdd);
	const publicationStartDays = publicationDays.filter((day) => {
		const invalidPublicationDates = ['-12-24', '-12-25', '-12-26', '-12-30'];
		const date = formatMachineDate(day);
		return !invalidPublicationDates.some((dateSuffix) =>
			date.endsWith(dateSuffix),
		);
	});

	return publicationStartDays;
};

// For GuardianWeekly take first available delivery date
const getWeeklyDeliveryDate = (testDate?: number): Date => {
	const result = getWeeklyDays(testDate)[0];
	if (result === undefined) {
		throw new Error('We could not find a valid weekly delivery date');
	}
	return result;
};
export const adLiteDeliveryDayAdjustment = 15;
const getProductFirstDeliveryDate = (
	productKey: ActiveProductKey,
	paperProductOptions?: ActivePaperProductOptions,
): Date | undefined => {
	switch (productKey) {
		// TODO : GuardianAdLite fed to formOnSubmit Stripe Payment Request (awaiting backend 0-day update or will fail to checkout)
		case 'GuardianAdLite':
			return addDays(new Date(), adLiteDeliveryDayAdjustment);
		case 'GuardianWeeklyDomestic':
		case 'GuardianWeeklyRestOfWorld': {
			return getWeeklyDeliveryDate();
		}
		case 'NationalDelivery':
		case 'HomeDelivery':
			if (paperProductOptions === undefined) {
				return undefined;
			}
			return getHomeDeliveryDays(Date.now(), paperProductOptions)[0];
		case 'SubscriptionCard': {
			if (paperProductOptions === undefined) {
				return undefined;
			}
			return getPaymentStartDate(Date.now(), paperProductOptions);
		}
		default:
			return undefined;
	}
};

export {
	addDays,
	getWeeklyDays,
	getWeeklyDeliveryDate,
	getProductFirstDeliveryDate,
};
