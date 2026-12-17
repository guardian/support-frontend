import { formatMachineDate } from 'helpers/utilities/dateFormatting';
import { getSubscriptionCardDate } from '../subscriptionCardDate';

describe('getSubscriptionCardDate', () => {
	it('returns the correct payment start date', () => {
		const today = 1596727469480;

		const day = formatMachineDate(
			getSubscriptionCardDate(today, 'EverydayPlus'),
		);
		expect(day).toBe('2020-08-17');

		const day2 = formatMachineDate(
			getSubscriptionCardDate(today, 'WeekendPlus'),
		);
		expect(day2).toBe('2020-08-22');

		const day3 = formatMachineDate(
			getSubscriptionCardDate(today, 'SaturdayPlus'),
		);
		expect(day3).toBe('2020-08-22');
	});
});
