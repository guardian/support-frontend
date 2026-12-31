import { SupportRegionId } from '@modules/internationalisation/countryGroup';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import { logException } from 'helpers/utilities/logger';
import { getLandingPrice } from './getLandingPrice';

jest.mock('helpers/utilities/logger', () => ({ logException: jest.fn() }));

const promotion: PromoWithCatalogInformation = {
	promoCode: 'INTRO_OFFER',
	name: 'Intro offer',
	campaignCode: 'TEST',
	appliesTo: {
		productRatePlanIds: [],
		countries: ['GB'],
		catalogRatePlans: [
			{ productKey: 'SupporterPlus', productRatePlanKey: 'Monthly' },
		],
	},
	startTimestamp: '2026-01-01T00:00:00.000Z',
	discount: { amount: 50, durationMonths: 3 },
};

const params = {
	supportRegionId: SupportRegionId.UK,
	productKey: 'SupporterPlus' as const,
	ratePlanKey: 'Monthly' as const,
	ratePlan: {
		id: 'monthly',
		pricing: { GBP: 12 },
		charges: {},
		billingPeriod: 'Month' as const,
		savingVsRetail: null,
		taxMode: null,
	},
};

describe('getLandingPrice', () => {
	it('calculates the display price and summary from the same promotion', () => {
		expect(getLandingPrice({ ...params, promotion })).toEqual({
			fullPriceWithCurrency: '£12',
			discountPriceWithCurrency: '£6',
			periodNoun: 'month',
			discountSummaryCopy: '£6/month for 3 months, then £12/month',
		});
	});

	it('uses singular duration for a one-period offer', () => {
		expect(
			getLandingPrice({
				...params,
				promotion: {
					...promotion,
					discount: { amount: 50, durationMonths: 1 },
				},
			}).discountSummaryCopy,
		).toBe('£6/month for the first month, then £12/month');
	});

	it('shows only the full price when there is no promotion', () => {
		expect(getLandingPrice(params)).toEqual({
			fullPriceWithCurrency: '£12',
			discountPriceWithCurrency: undefined,
			periodNoun: 'month',
			discountSummaryCopy: undefined,
		});
	});

	it('does not show a discount when the promotion does not change the price', () => {
		const result = getLandingPrice({
			...params,
			promotion: { ...promotion, discount: { amount: 0, durationMonths: 3 } },
		});
		expect(result.discountPriceWithCurrency).toBeUndefined();
		expect(result.discountSummaryCopy).toBeUndefined();
	});

	it('accepts a zero catalog price', () => {
		const result = getLandingPrice({
			...params,
			ratePlan: { ...params.ratePlan, pricing: { GBP: 0 } },
		});
		expect(result.fullPriceWithCurrency).toBe('£0');
	});

	it('logs and throws when the currency price is missing', () => {
		const message =
			'Price not found in product catalog. Product: SupporterPlus. Rate Plan: Monthly. Currency: GBP';
		expect(() =>
			getLandingPrice({
				...params,
				ratePlan: { ...params.ratePlan, pricing: {} },
			}),
		).toThrow(message);
		expect(logException).toHaveBeenCalledWith(message);
	});
});
