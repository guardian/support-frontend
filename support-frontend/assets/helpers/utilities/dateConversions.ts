import dayjs from 'dayjs';
import type { DateYMDString } from 'helpers/types/DateString';

export const formatMachineDate = (date: Date): DateYMDString =>
	dayjs(date).format('YYYY-MM-DD') as DateYMDString;
export const formatUserDate = (date: Date): string =>
	dayjs(date).format('dddd, MMMM D, YYYY');
