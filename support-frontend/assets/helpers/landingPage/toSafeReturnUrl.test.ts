import { toSafeReturnUrl } from './toSafeReturnUrl';

describe('toSafeReturnUrl', () => {
	// jsdom runs on localhost, so the base domain is theguardian.com
	it.each([
		'https://theguardian.com/crosswords/quick/17000',
		'https://www.theguardian.com/games/wordiply',
		'https://www.theguardian.com/crosswords/quick/17000?foo=bar#top',
		'https://manage.theguardian.com/',
	])('accepts %s', (url) => {
		expect(toSafeReturnUrl(url)).toBe(url);
	});

	it.each([
		undefined,
		null,
		'',
		'/crosswords/quick/17000',
		'crosswords/quick/17000',
		'//evil.com',
		'https://evil.com',
		'https://theguardian.com.evil.com',
		'https://eviltheguardian.com',
		'https://evil.com@theguardian.com',
		'https://theguardian.com@evil.com',
		'https://user:pass@www.theguardian.com/',
		'https:\\\\evil.com',
		'http://www.theguardian.com/crosswords',
		'javascript:alert(1)',
		'https://www.theguardian.com\t.evil.com',
		'https://evil.com/?u=https://www.theguardian.com',
	])('rejects %j', (url) => {
		expect(toSafeReturnUrl(url)).toBeUndefined();
	});
});
