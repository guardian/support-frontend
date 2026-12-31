import { findAddressesForPostcode } from './postcodeLookup';

jest.mock('helpers/globalsAndSwitches/globals', () => ({
	getGlobal: jest.fn(() => true),
}));

jest.mock('helpers/urls/routes', () => ({
	postcodeLookupUrl: jest.fn(() => '/api/postcode-lookup'),
}));

describe('findAddressesForPostcode', () => {
	it('posts the postcode as JSON and returns the addresses', async () => {
		const addresses = [{ lineOne: 'Kings Place' }];
		const originalFetch = global.fetch;
		const mockFetch = jest.fn().mockResolvedValue({
			ok: true,
			json: () => Promise.resolve(addresses),
		});
		global.fetch = mockFetch;
		try {
			await expect(findAddressesForPostcode('N1 9GU')).resolves.toEqual(
				addresses,
			);
			expect(mockFetch).toHaveBeenCalledWith('/api/postcode-lookup', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: '{"postcode":"N1 9GU"}',
			});
			expect(mockFetch).toHaveBeenCalledTimes(1);
		} finally {
			global.fetch = originalFetch;
		}
	});
});
