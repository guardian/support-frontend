import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import { getLandingPromotion } from './getLandingPromotion';

const promotion = (
	promoCode: string,
	countries: PromoWithCatalogInformation['appliesTo']['countries'],
	ratePlan: 'Monthly' | 'Annual',
): PromoWithCatalogInformation => ({
	promoCode,
	name: promoCode,
	campaignCode: 'TEST',
	appliesTo: {
		productRatePlanIds: [],
		countries,
		catalogRatePlans: [
			{ productKey: 'SupporterPlus', productRatePlanKey: ratePlan },
		],
	},
	startTimestamp: '2026-01-01T00:00:00.000Z',
});

const monthly = {
	productKey: 'SupporterPlus',
	ratePlanKey: 'Monthly',
} as const;
const codes = ['INTRO_DEEP_DISCOUNT', 'INTRO_OFFER_ANNUAL', 'INTRO_OFFER'];

describe('getLandingPromotion', () => {
	const originalPromotions = window.guardian.promotions;

	afterEach(() => {
		window.guardian.promotions = originalPromotions;
	});

	it('selects a configured offer eligible for the country, product and rate plan', () => {
		const wrongCountry = promotion('INTRO_DEEP_DISCOUNT', ['US'], 'Monthly');
		const wrongPlan = promotion('INTRO_OFFER_ANNUAL', ['GB'], 'Annual');
		const eligible = promotion('INTRO_OFFER', ['GB'], 'Monthly');

		window.guardian.promotions = [wrongCountry, wrongPlan, eligible];

		expect(getLandingPromotion(codes, 'GB', monthly)).toBe(eligible);
	});

	it('uses the existing checkout fallback when no configured offer matches', () => {
		const fallback = promotion('DEFAULT', ['GB'], 'Monthly');
		const wrongPlan = promotion('INTRO_OFFER_ANNUAL', ['GB'], 'Annual');

		window.guardian.promotions = [fallback, wrongPlan];
		expect(getLandingPromotion(codes, 'GB', monthly)).toBe(fallback);
		window.guardian.promotions = [wrongPlan];
		expect(getLandingPromotion(codes, 'GB', monthly)).toBeUndefined();
	});

	it('uses the first eligible offer in the configured order', () => {
		const first = promotion('INTRO_DEEP_DISCOUNT', ['GB'], 'Monthly');
		const last = promotion('INTRO_OFFER', ['GB'], 'Monthly');
		window.guardian.promotions = [last, first];

		expect(getLandingPromotion(codes, 'GB', monthly)).toBe(first);
	});
});
