export function getLongMonthPrev(date: Date): string {
	return date.toLocaleDateString('default', {
		month: 'long',
	});
}

function getNumericYear(date: Date): string {
	return date.toLocaleDateString('default', {
		year: 'numeric',
	});
}

function nth(d: number) {
	if (d >= 11 && d <= 13) {
		return 'th';
	}

	switch (d % 10) {
		case 1:
			return 'st';

		case 2:
			return 'nd';

		case 3:
			return 'rd';

		default:
			return 'th';
	}
}

function getDateWithOrdinalPrev(date: Date): string {
	const dayOfMonth = date.getDate();
	return `${dayOfMonth}${nth(dayOfMonth)}`;
}

export function getDateStringPrev(date: Date): string {
	const day = getDateWithOrdinalPrev(date);
	const month = getLongMonthPrev(date);
	const year = getNumericYear(date);
	return `${day} ${month} ${year}`;
}
