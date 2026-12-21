import dayjs from 'dayjs';

export type Day = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const numberOfWeeksWeDeliverTo = 4;

// For the purposes of fulfillment delays we consider the week to start on Monday
// so Sunday (day 0) should be day 7
export const isoDay = (day: Day) => day || 7;

const getDateOfDeliveryDayInCurrentWeek = (today: number, day: Day): Date => {
	const todayOffset = isoDay(dayjs(today).day());
	const dayOffset = isoDay(day);
	const diff = dayOffset - todayOffset;
	return dayjs(today).add(diff, 'day').toDate();
};

export const getNextDeliveryDay = (previousDeliveryDay: Date) =>
	dayjs(previousDeliveryDay).add(7, 'day').toDate();

export const getDeliveryDays = (
	today: number,
	day: Day,
	length: number = numberOfWeeksWeDeliverTo,
): Date[] => {
	const initial = getDateOfDeliveryDayInCurrentWeek(today, day);
	const deliveryDays = [initial];

	for (let i = 1; i <= length; i += 1) {
		const previousDay = deliveryDays[i - 1];
		if (previousDay) {
			deliveryDays.push(getNextDeliveryDay(previousDay));
		}
	}

	return deliveryDays;
};
