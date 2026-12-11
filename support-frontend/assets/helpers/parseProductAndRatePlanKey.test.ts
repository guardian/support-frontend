import { parseProductAndRatePlanKey } from './parseProductAndRatePlanKey';

describe('parseProductAndRatePlan', () => {
	it('parses and returns valid product and rate plan combination', () => {
		const product = 'SupporterPlus';
		const ratePlan = 'MonthlyTaxExclusive';

		const result = parseProductAndRatePlanKey(product, ratePlan);

		expect(result).toEqual({
			productKey: 'SupporterPlus',
			ratePlanKey: 'MonthlyTaxExclusive',
		});
	});

	it('returns undefined when product and rate plan exist but are not active', () => {
		const product = 'HomeDelivery';
		const ratePlan = 'Everyday';

		const result = parseProductAndRatePlanKey(product, ratePlan);

		expect(result).toEqual(undefined);
	});

	it('returns undefined when product and rate plan do not exist', () => {
		const product = 'FakeProduct';
		const ratePlan = 'FakeRatePlan';

		const result = parseProductAndRatePlanKey(product, ratePlan);

		expect(result).toEqual(undefined);
	});

	it('returns undefined for a product and rate plan which both exist, but do not belong together', () => {
		const product = 'Contribution';
		const ratePlan = 'QuarterlyPlus';

		const result = parseProductAndRatePlanKey(product, ratePlan);

		expect(result).toEqual(undefined);
	});
});
