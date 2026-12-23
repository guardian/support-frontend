import dayjs from 'dayjs';
import { formatMachineDate } from 'helpers/utilities/dateFormatting';
import { getDeliveryDays, numberOfWeeksWeDeliverTo } from './deliveryDays';

const normalDelayWeeks = 1;
const extraDelayWeeks = 2;
const extraDelayCutoffWeekday = 3;

export const getWeeklyDates = (testDate?: number): Date[] => {
	const now = dayjs(testDate);
	const currentWeekday = now.day();

	const weeksToAdd =
		currentWeekday > extraDelayCutoffWeekday || currentWeekday === 0 // Sunday is considered the last day of the week
			? extraDelayWeeks
			: normalDelayWeeks;
	const allDeliveryDays = getDeliveryDays(
		now.valueOf(),
		5,
		numberOfWeeksWeDeliverTo + weeksToAdd,
	);

	const publicationDays = allDeliveryDays.splice(weeksToAdd);
	const publicationStartDays = publicationDays.filter((day) => {
		const invalidPublicationDates = [
			'-12-24',
			'-12-25',
			'-12-26',
			'-12-30',
			'-12-27',
		];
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
