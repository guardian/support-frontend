// ----- Imports ----- //
import type { CountryCode } from '@modules/internationalisation/country';
import {
	AUDCountries,
	EURCountries,
	GBPCountries,
	UnitedStates,
} from '@modules/internationalisation/countryGroup';
import type { CurrencyCode } from '@modules/internationalisation/currency';
import { detect, fromCountry } from '../currency';

let mockCurrency: CurrencyCode | null | undefined = null;
jest.mock('helpers/urls/url', () => ({
	getQueryParameter: () => mockCurrency,
}));
// ----- Tests ----- //
describe('detect currency', () => {
	it('should return the currency for the supplied country group if there is no query parameter set (GBP)', () => {
		mockCurrency = null;
		expect(detect(GBPCountries)).toEqual('GBP');
	});
	it('should return the currency for the supplied country group if there is no query parameter set (USD)', () => {
		mockCurrency = null;
		expect(detect(UnitedStates)).toEqual('USD');
	});
	it('should return the currency from the query parameter (USD)', () => {
		mockCurrency = 'USD';
		expect(detect(GBPCountries)).toEqual('USD');
	});
	it('should return the currency from the query parameter (GBP)', () => {
		mockCurrency = 'GBP';
		expect(detect(UnitedStates)).toEqual('GBP');
	});
	it('should return the currency from the query parameter (AUD)', () => {
		mockCurrency = 'AUD';
		expect(detect(UnitedStates)).toEqual('AUD');
	});
	it('should return the currency for the supplied country group if there is no query parameter set (AUDCountries)', () => {
		mockCurrency = null;
		expect(detect(AUDCountries)).toEqual('AUD');
	});
	it('should return the currency from the query parameter (EUR)', () => {
		mockCurrency = 'EUR';
		expect(detect(UnitedStates)).toEqual('EUR');
	});
	it('should return the currency for the supplied country group if there is no query parameter set (EURCountries)', () => {
		mockCurrency = null;
		expect(detect(EURCountries)).toEqual('EUR');
	});
});

describe('fromCountry', () => {
	it('should return the currency for a country', () => {
		expect(fromCountry('GB')).toEqual('GBP');
		expect(fromCountry('US')).toEqual('USD');
		expect(fromCountry('AU')).toEqual('AUD');
		expect(fromCountry('NZ')).toEqual('NZD');
	});
	it('should fall back to GBP for a country not in any country group', () => {
		expect(fromCountry('XX' as CountryCode)).toEqual('GBP');
	});
});
