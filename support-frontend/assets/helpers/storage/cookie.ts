import dayjs from 'dayjs';

// Trim subdomains for prod, code and dev.
const getShortDomain = (): string => {
	const domain = document.domain || '';
	return domain.replace(/^(www|m\.code|dev|m|support)\./, '.');
};

const getDomainAttribute = (): string => {
	const shortDomain = getShortDomain();
	return shortDomain === 'localhost' ? '' : ` domain=${shortDomain};`;
};

// ----- Exports ----- //
export function get(name: string): string | null | undefined {
	const cookies = document.cookie.split('; ');

	for (let i = cookies.length - 1; i >= 0; i -= 1) {
		const cookie = cookies[i];
		if (cookie?.startsWith(name + '=')) {
			return cookie.substr(cookie.indexOf('=') + 1);
		}
	}

	return null;
}
// Sets a cookie, modified from dotcom (https://github.com/guardian/frontend).
export function set(
	name: string,
	value: string,
	daysToLive?: number | null,
): void {
	const now = dayjs();
	const expires = daysToLive
		? now.add(daysToLive, 'day').toDate()
		: now.add(5, 'month').startOf('month').toDate();

	document.cookie = `${name}=${value}; path=/; secure; expires=${expires.toUTCString()};${getDomainAttribute()}`;
}
