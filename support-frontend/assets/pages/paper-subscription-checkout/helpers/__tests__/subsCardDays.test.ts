// ----- Imports ----- //

import {
	EverydayPlus,
	SaturdayPlus,
	SixdayPlus,
	Sunday,
	WeekendPlus,
} from '@modules/product/productOptions';
import dayjs from 'dayjs';
import type { ActivePaperProductOptions } from 'helpers/productCatalogToProductOption';
import { getFormattedStartDate, getPaymentStartDate } from '../subsCardDays';
import {
	getFormattedStartDatePrev,
	getPaymentStartDatePrev,
} from '../subsCardDaysPrev';

const today = 1596727469480;
describe('getPaymentStartDate', () => {
	it('returns the correct payment start date', () => {
		const day = getFormattedStartDatePrev(
			getPaymentStartDate(today, EverydayPlus),
		);
		expect(day).toBe('17 August 2020');

		const day2 = getFormattedStartDatePrev(
			getPaymentStartDate(today, WeekendPlus),
		);
		expect(day2).toBe('22 August 2020');

		const day3 = getFormattedStartDatePrev(
			getPaymentStartDate(today, SaturdayPlus),
		);
		expect(day3).toBe('22 August 2020');
	});
});
describe('matchPaymentStartDateDay', () => {
	it.each([
		[EverydayPlus],
		[SaturdayPlus],
		[SixdayPlus],
		[Sunday],
		[WeekendPlus],
	])('returns matching dates for %s)', (productOption) => {
		for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
			const startDate = dayjs(today).add(dayOffset, 'day').valueOf();
			const paymentStartDate = getFormattedStartDate(
				getPaymentStartDate(
					startDate,
					productOption as ActivePaperProductOptions,
				),
			);
			const paymentStartDatePrev = getFormattedStartDatePrev(
				getPaymentStartDatePrev(
					startDate,
					productOption as ActivePaperProductOptions,
				),
			);
			expect(paymentStartDate).toBe(paymentStartDatePrev);
		}
	});
});
