import dayjs from 'dayjs';
import advancedFormat from 'dayjs/plugin/advancedFormat';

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
