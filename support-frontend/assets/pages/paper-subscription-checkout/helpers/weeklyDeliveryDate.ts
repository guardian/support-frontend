import {
	getDeliveryDays,
	getNextDeliveryDay,
	numberOfWeeksWeDeliverTo,
} from 'helpers/subscriptionsForms/deliveryDays';
import { formatMachineDate } from 'helpers/utilities/dateFormatting';

const normalDelayWeeks = 1;
const extraDelayWeeks = 2;
const extraDelayCutoffWeekday = 3;

export const getWeeklyDates = (testDate?: number): Date[] => {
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

export const getFirstWeeklyDeliveryDate = (testDate?: number): Date => {
	const result = getWeeklyDates(testDate)[0];
	if (result === undefined) {
		throw new Error('We could not find a valid weekly delivery date');
	}
	return result;
};
