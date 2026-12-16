import dayjs from 'dayjs';
import advancedFormat from 'dayjs/plugin/advancedFormat';
import type { DateYMDString } from 'helpers/types/DateString';

dayjs.extend(advancedFormat);

export const formatLongMonth = (date: Date): string =>
	dayjs(date).format('MMMM');
export const formatOrdinalDay = (date: Date): string =>
	dayjs(date).format('Do');
export const formatOrdinalDate = (date: Date): string =>
	dayjs(date).format('Do MMMM YYYY');
export const formatMachineDate = (date: Date): DateYMDString =>
	dayjs(date).format('YYYY-MM-DD') as DateYMDString;
export const formatUserDate = (date: Date): string =>
	dayjs(date).format('dddd, MMMM D, YYYY');
