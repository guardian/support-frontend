import dayjs from 'dayjs';
import advancedFormat from 'dayjs/plugin/advancedFormat';
import type { DateYMDString } from 'helpers/types/DateString';

dayjs.extend(advancedFormat);

export function getLongMonth(date: Date): string {
	return dayjs(date).format('MMMM');
}

export function getDateWithOrdinal(date: Date): string {
	return dayjs(date).format('Do');
}

export function getDateString(date: Date): string {
	return dayjs(date).format('Do MMMM YYYY');
}

export const formatMachineDate = (date: Date): DateYMDString =>
	dayjs(date).format('YYYY-MM-DD') as DateYMDString;
export const formatUserDate = (date: Date): string =>
	dayjs(date).format('dddd, MMMM D, YYYY');
