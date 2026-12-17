import { formatMachineDate } from 'helpers/utilities/dateFormatting';
import { getSubscriptionCardDate } from '../subscriptionCardDate';

describe('getSubscriptionCardDate', () => {
	it('returns the correct payment start date', () => {
		const today = 1596727469480;

		const day = getSubscriptionCardDate(today, 'EverydayPlus');
		expect(formatMachineDate(day)).toBe('2020-08-17');

		const day2 = getSubscriptionCardDate(today, 'WeekendPlus');
		expect(formatMachineDate(day2)).toBe('2020-08-22');

		const day3 = getSubscriptionCardDate(today, 'SaturdayPlus');
		expect(formatMachineDate(day3)).toBe('2020-08-22');
	});
});
