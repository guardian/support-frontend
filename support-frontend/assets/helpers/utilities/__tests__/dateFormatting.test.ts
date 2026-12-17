import {
	formatLongMonth,
	formatMachineDate,
	formatOrdinalDate,
	formatUserDate,
} from '../dateFormatting';

/* 2019-02-27 05:00 GMT */
const wednesday = 1551275752198;

describe('formatMachineDate', () => {
	it('formats date in YYYY-DD-MM format', () => {
		expect(formatMachineDate(new Date(wednesday))).toEqual('2019-02-27');
	});
});

describe('formatUserDate', () => {
	it('formats date in a readable format', () => {
		expect(formatUserDate(new Date(wednesday))).toEqual(
			'Wednesday, February 27, 2019',
		);
	});
});

describe('formatLongMonth', () => {
	it.each([
		['2026-01-01', 'January'],
		['2026-02-02', 'February'],
		['2026-03-03', 'March'],
		['2026-04-10', 'April'],
		['2026-05-11', 'May'],
		['2026-06-12', 'June'],
		['2026-07-13', 'July'],
		['2026-08-20', 'August'],
		['2026-09-21', 'September'],
		['2026-10-22', 'October'],
		['2026-11-23', 'November'],
		['2026-12-24', 'December'],
	])('for date %s returns %s)', (testDate, formattedTestDate) => {
		expect(formatLongMonth(new Date(`${testDate}T00:00:00`))).toBe(
			formattedTestDate,
		);
	});
});

describe('formatOrdinalDate', () => {
	it.each([
		['2026-01-01', '1st January 2026'],
		['2026-01-02', '2nd January 2026'],
		['2026-01-03', '3rd January 2026'],
		['2026-01-10', '10th January 2026'],
		['2026-01-11', '11th January 2026'],
		['2026-01-12', '12th January 2026'],
		['2026-01-13', '13th January 2026'],
		['2026-01-20', '20th January 2026'],
		['2026-01-21', '21st January 2026'],
		['2026-01-22', '22nd January 2026'],
		['2026-01-23', '23rd January 2026'],
		['2026-01-24', '24th January 2026'],
		['2026-01-30', '30th January 2026'],
		['2026-01-31', '31st January 2026'],
	])('for date %s returns %s)', (testDate, formattedTestDate) => {
		expect(formatOrdinalDate(new Date(`${testDate}T00:00:00`))).toBe(
			formattedTestDate,
		);
	});
});
