import dayjs from 'dayjs';
import { formatMachineDate } from 'helpers/utilities/dateConversions';
import type { ActivePaperProductOptions } from '../../../helpers/productCatalogToProductOption';
import type { DayOfWeekIndex } from './homeDeliveryDays';

const additionalDays = [
	{
		Everyday: 8,
		Sixday: 8,
		Weekend: 13,
		Sunday: 14,
		Saturday: 13,
		EverydayPlus: 8,
		SixdayPlus: 8,
		WeekendPlus: 13,
		SaturdayPlus: 13,
	},
	{
		Everyday: 10,
		Sixday: 10,
		Weekend: 12,
		Sunday: 13,
		Saturday: 12,
		EverydayPlus: 10,
		SixdayPlus: 10,
		WeekendPlus: 12,
		SaturdayPlus: 12,
	},
	{
		Everyday: 9,
		Sixday: 9,
		Weekend: 11,
		Sunday: 12,
		Saturday: 11,
		EverydayPlus: 9,
		SixdayPlus: 9,
		WeekendPlus: 11,
		SaturdayPlus: 11,
	},
	{
		Everyday: 8,
		Sixday: 8,
		Weekend: 10,
		Sunday: 11,
		Saturday: 10,
		EverydayPlus: 8,
		SixdayPlus: 8,
		WeekendPlus: 10,
		SaturdayPlus: 10,
	},
	{
		Everyday: 11,
		Sixday: 11,
		Weekend: 16,
		Sunday: 17,
		Saturday: 16,
		EverydayPlus: 11,
		SixdayPlus: 11,
		WeekendPlus: 16,
		SaturdayPlus: 16,
	},
	{
		Everyday: 10,
		Sixday: 10,
		Weekend: 15,
		Sunday: 16,
		Saturday: 15,
		EverydayPlus: 10,
		SixdayPlus: 10,
		WeekendPlus: 15,
		SaturdayPlus: 15,
	},
	{
		Everyday: 9,
		Sixday: 9,
		Weekend: 14,
		Sunday: 15,
		Saturday: 14,
		EverydayPlus: 9,
		SixdayPlus: 9,
		WeekendPlus: 14,
		SaturdayPlus: 14,
	},
] as const;

const monthText = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December',
];
const milsInADay = 1000 * 60 * 60 * 24;

const getFormattedStartDatePrev = (startDate: Date): string => {
	const machineDateArray = formatMachineDate(startDate).split('-');
	return `${machineDateArray[2]} ${monthText[startDate.getMonth()]} ${
		machineDateArray[0]
	}`;
};

const getPaymentStartDatePrev = (
	date: number,
	productOption: ActivePaperProductOptions,
): Date => {
	const day = new Date(date).getDay() as DayOfWeekIndex;
	const delay = additionalDays[day][productOption];
	const delayInMils = delay * milsInADay;
	return new Date(date + delayInMils);
};

export const getFormattedStartDate = (startDate: Date): string => {
	return dayjs(startDate).format('D MMMM YYYY');
};
export const getPaymentStartDate = (
	date: number,
	productOption: ActivePaperProductOptions,
): Date => {
	const dateJs = dayjs(date);
	const dayOffset = additionalDays[dateJs.day()][productOption];
	return dateJs.add(dayOffset, 'day').toDate();
};

export { getFormattedStartDatePrev, getPaymentStartDatePrev };
