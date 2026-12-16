import {
	defaultReturnAddress,
	getReturnAddress,
	setReturnAddress,
} from './sessionStorage';

afterEach(() => window.sessionStorage.clear());

describe('getReturnAddress', () => {
	it('returns a stored Guardian URL', () => {
		const link = 'https://www.theguardian.com/uk';
		setReturnAddress({ link });
		expect(getReturnAddress()).toBe(link);
	});

	it.each(['https://example.com/', 'javascript:alert(1)'])(
		'falls back to the default for an unsafe stored URL: %s',
		(link) => {
			setReturnAddress({ link });
			expect(getReturnAddress()).toBe(defaultReturnAddress);
		},
	);
});
