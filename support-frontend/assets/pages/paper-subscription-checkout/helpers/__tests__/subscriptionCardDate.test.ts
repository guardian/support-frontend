import dayjs from 'dayjs';
import { getSubscriptionCardDate } from '../subscriptionCardDate';

describe('getSubscriptionCardDate', () => {
	it('returns the correct payment start date', () => {
		const today = dayjs('2020-08-06').valueOf();
		const everyday = dayjs('2020-08-17').valueOf();
		const weekendOrSaturday = dayjs('2020-08-22').valueOf();

		const day = getSubscriptionCardDate(today, 'EverydayPlus');
		expect(day.setHours(0, 0, 0, 0)).toEqual(everyday);

		const day2 = getSubscriptionCardDate(today, 'WeekendPlus');
		expect(day2.setHours(0, 0, 0, 0)).toEqual(weekendOrSaturday);

		const day3 = getSubscriptionCardDate(today, 'SaturdayPlus');
		expect(day3.setHours(0, 0, 0, 0)).toEqual(weekendOrSaturday);
	});
});
