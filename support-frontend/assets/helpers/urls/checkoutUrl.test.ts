import { SupportRegionId } from '@modules/internationalisation/countryGroup';
import { buildCheckoutUrl } from './checkoutUrl';

describe('buildCheckoutUrl', () => {
	describe('Contribution', () => {
		it('builds the correct URL with product, ratePlan and contribution amount', () => {
			const url = buildCheckoutUrl(SupportRegionId.UK, {
				tierProductAndRatePlan: {
					productKey: 'Contribution',
					ratePlanKey: 'Monthly',
				},
				contribution: 5,
			});
			expect(url).toBe(
				'/uk/checkout?product=Contribution&ratePlan=Monthly&contribution=5',
			);
		});

		it('encodes the contribution amount as a string', () => {
			const url = buildCheckoutUrl(SupportRegionId.UK, {
				tierProductAndRatePlan: {
					productKey: 'Contribution',
					ratePlanKey: 'Annual',
				},
				contribution: 120,
			});
			expect(url).toContain('contribution=120');
		});
	});

	describe('SupporterPlus', () => {
		it('builds the correct URL without a promo code', () => {
			const url = buildCheckoutUrl(SupportRegionId.US, {
				tierProductAndRatePlan: {
					productKey: 'SupporterPlus',
					ratePlanKey: 'Monthly',
				},
			});
			expect(url).toBe('/us/checkout?product=SupporterPlus&ratePlan=Monthly');
		});

		it('includes promoCode when provided', () => {
			const url = buildCheckoutUrl(SupportRegionId.US, {
				tierProductAndRatePlan: {
					productKey: 'SupporterPlus',
					ratePlanKey: 'Annual',
				},
				contribution: undefined,
				promoCode: 'SPROMO',
			});
			expect(url).toBe(
				'/us/checkout?product=SupporterPlus&ratePlan=Annual&promoCode=SPROMO',
			);
		});

		it('omits promoCode when undefined', () => {
			const url = buildCheckoutUrl(SupportRegionId.US, {
				tierProductAndRatePlan: {
					productKey: 'SupporterPlus',
					ratePlanKey: 'Monthly',
				},
			});
			expect(url).not.toContain('promoCode');
		});
	});

	describe('DigitalSubscription', () => {
		it('builds the correct URL without a promo code', () => {
			const url = buildCheckoutUrl(SupportRegionId.CA, {
				tierProductAndRatePlan: {
					productKey: 'DigitalSubscription',
					ratePlanKey: 'Monthly',
				},
			});
			expect(url).toBe(
				'/ca/checkout?product=DigitalSubscription&ratePlan=Monthly',
			);
		});

		it('includes promoCode when provided', () => {
			const url = buildCheckoutUrl(SupportRegionId.CA, {
				tierProductAndRatePlan: {
					productKey: 'DigitalSubscription',
					ratePlanKey: 'Annual',
				},
				contribution: undefined,
				promoCode: 'DIGISUB20',
			});
			expect(url).toBe(
				'/ca/checkout?product=DigitalSubscription&ratePlan=Annual&promoCode=DIGISUB20',
			);
		});
	});

	describe('URL format', () => {
		it('always starts with support Region Id?', () => {
			const url = buildCheckoutUrl(SupportRegionId.EU, {
				tierProductAndRatePlan: {
					productKey: 'Contribution',
					ratePlanKey: 'Monthly',
				},
				contribution: 5,
			});
			expect(url).toMatch(/^\/eu\/checkout\?/);
		});

		it('does not include contribution for SupporterPlus', () => {
			const url = buildCheckoutUrl(SupportRegionId.EU, {
				tierProductAndRatePlan: {
					productKey: 'SupporterPlus',
					ratePlanKey: 'Monthly',
				},
				contribution: undefined,
				promoCode: 'TEST',
			});
			expect(url).not.toContain('contribution');
		});

		it('does not include contribution for DigitalSubscription', () => {
			const url = buildCheckoutUrl(SupportRegionId.UK, {
				tierProductAndRatePlan: {
					productKey: 'DigitalSubscription',
					ratePlanKey: 'Annual',
				},
			});
			expect(url).not.toContain('contribution');
		});
	});
});
