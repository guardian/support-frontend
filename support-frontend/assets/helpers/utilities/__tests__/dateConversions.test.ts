import { formatMachineDate, formatUserDate } from '../dateConversions';
import {
	formatMachineDatePrev,
	formatUserDatePrev,
} from '../dateConversionsPrev';

/* 2019-02-27 05:00 GMT */
const wednesday = 1551275752198;

describe('formatMachineDate', () => {
	it('formats date in YYYY-DD-MM format', () => {
		expect(formatMachineDate(new Date(wednesday))).toEqual('2019-02-27');
		expect(formatMachineDate(new Date(wednesday))).toBe(
			formatMachineDatePrev(new Date(wednesday)),
		);
	});
});

describe('formatUserDate', () => {
	it('formats date in a readable format', () => {
		expect(formatUserDate(new Date(wednesday))).toEqual(
			'Wednesday, February 27, 2019',
		);
		expect(formatUserDate(new Date(wednesday))).toBe(
			formatUserDatePrev(new Date(wednesday)),
		);
	});
});
