import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { formatMachineDate } from 'helpers/utilities/dateFormatting';
import {
	getFirstWeeklyDeliveryDate,
	getWeeklyDates,
} from 'pages/paper-subscription-checkout/helpers/weeklyDeliveryDate';

function getDaysBetween(start: Dayjs, end: Dayjs) {
	const range = [];
	let current = start;
	while (!current.isAfter(end, 'day')) {
		range.push(current);
		current = current.add(1, 'day');
	}
	return range;
}

// 2019-02-26T10:09:12.198Z
const tuesday = 1551175752198;

// 2019-03-07T00:20:18.000Z
const thursday = 1551918018000;

// 2019-03-10T00:00:00.000Z
const sunday = 1552176000000;

// 2019-12-09T11:38:40.247Z
const ninthOfDecember = 1575891520247;
const weeklyDayTests = [
	{
		desc: 'if you order before wednesday midnight, it delivers the Weekly on Friday week',
		day: tuesday,
		weeklyDate: '2019-03-08',
	},
	{
		desc: 'if you order after wednesday, it delivers the Weekly on Friday fortnight',
		day: thursday,
		weeklyDate: '2019-03-22',
	},
	{
		desc: 'if you order on a Sunday, it delivers the Weekly on Friday week',
		day: sunday,
		weeklyDate: '2019-03-22',
	},
	{
		desc: 'should not offer the 27th of December as a possible delivery date',
		day: ninthOfDecember,
		weeklyDate: undefined,
	},
];
describe.each(weeklyDayTests)('getWeeklyDays', ({ desc, day, weeklyDate }) => {
	it(desc, () => {
		const days = getWeeklyDates(day);
		if (weeklyDate) {
			expect(formatMachineDate(days[0]!)).toEqual(weeklyDate);
		} else {
			expect(
				days.find((d) => d.getDate() === 27 && d.getMonth() === 1),
			).toEqual(undefined);
			expect(days.length).toEqual(5);
		}
	});
});

describe('getWeeklyDeliveryDate', () => {
	it('will always find a delivery date greater than 8 days from today', () => {
		const startDate = dayjs().startOf('year');
		const endDate = dayjs().endOf('year');
		const daysInCurrentYear = getDaysBetween(startDate, endDate);

		daysInCurrentYear.map((day) => {
			const deliveryDate = dayjs(
				getFirstWeeklyDeliveryDate(day.toDate().getTime()),
			);
			const eightDaysTime = day.add(8, 'day'); // earliest is before wednesday midnight, it delivers the Weekly on Friday week
			expect(deliveryDate.isAfter(eightDaysTime)).toBe(true);
		});
	});
});
