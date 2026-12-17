import dayjs from 'dayjs';
import type { PaperRatePlanKey } from 'helpers/productCatalog';
import type { Day } from 'helpers/subscriptionsForms/deliveryDays';
import {
	getDeliveryDays,
	isoDay,
	numberOfWeeksWeDeliverTo,
} from 'helpers/subscriptionsForms/deliveryDays';

const everyDayAndSixDay = [3, 3, 3, 3, 6, 5, 4] as const;
const weekendAndSaturday = [6, 5, 4, 3, 9, 8, 7] as const;
const sunday = [7, 6, 5, 4, 10, 9, 8] as const;

const getDaysToAdd = (today: Day, ratePlanKey: PaperRatePlanKey): number => {
	switch (ratePlanKey) {
		case 'EverydayPlus':
		case 'SixdayPlus':
			return everyDayAndSixDay[today];

		case 'WeekendPlus':
		case 'SaturdayPlus':
			return weekendAndSaturday[today];

		case 'Sunday':
			return sunday[today];
	}
};

export const daysTillNextDelivery = (
	currentWeekDay: number,
	deliveryDay: number,
): number =>
	currentWeekDay > deliveryDay
		? 7 - currentWeekDay + deliveryDay
		: deliveryDay - currentWeekDay;

export const canDeliverOnNextDeliveryDay = (
	currentWeekDay: number,
	deliveryDay: number,
	delayDays: number,
): boolean => daysTillNextDelivery(currentWeekDay, deliveryDay) >= delayDays;

export const getHomeDeliveryDates = (
	today: number,
	ratePlanKey: PaperRatePlanKey,
): Date[] => {
	const dayOfWeek = dayjs(today).day();
	const dayDelay = getDaysToAdd(dayOfWeek, ratePlanKey);
	const dayDelivery = ((dayOfWeek + dayDelay) % 7) as Day;
	const canMakeNextDelivery = canDeliverOnNextDeliveryDay(
		dayOfWeek,
		dayDelivery,
		dayDelay,
	);
	const deliveryThisWeek = isoDay(dayDelivery) > isoDay(dayOfWeek);
	const weeksToAdd = canMakeNextDelivery && deliveryThisWeek ? 0 : 1;
	return getDeliveryDays(
		today,
		dayDelivery,
		numberOfWeeksWeDeliverTo + weeksToAdd,
	).splice(weeksToAdd);
};
