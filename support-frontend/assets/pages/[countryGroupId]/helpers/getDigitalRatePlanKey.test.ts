import { SupportRegionId } from '@modules/internationalisation/countryGroup';
import { getDigitalRatePlanKey } from './getDigitalRatePlanKey';

describe('getDigitalRatePlanKey', () => {
	it('returns the billing period key for non-Canada regions with SupporterPlus product', () => {
		const result = getDigitalRatePlanKey(
			SupportRegionId.UK,
			'SupporterPlus',
			'MONTHLY',
		);

		expect(result).toEqual({
			productKey: 'SupporterPlus',
			ratePlanKey: 'Monthly',
		});
	});

	it('appends TaxExclusive for Canada with DigitalPlus product', () => {
		const result = getDigitalRatePlanKey(
			SupportRegionId.CA,
			'DigitalSubscription',
			'ANNUAL',
		);
		expect(result).toEqual({
			productKey: 'DigitalSubscription',
			ratePlanKey: 'AnnualTaxExclusive',
		});
	});

	it('returns the billing period key for Canada with Contribution product', () => {
		const result = getDigitalRatePlanKey(
			SupportRegionId.CA,
			'Contribution',
			'ANNUAL',
		);
		expect(result).toEqual({
			productKey: 'Contribution',
			ratePlanKey: 'Annual',
		});
	});

	it('throws an exception if the contributionType is ONE_OFF (this should not ever happen)', () => {
		expect(() =>
			getDigitalRatePlanKey(SupportRegionId.US, 'Contribution', 'ONE_OFF'),
		).toThrow(
			'getDigitalRatePlanKey called with unexpected contribution type ONE_OFF',
		);
	});
});
