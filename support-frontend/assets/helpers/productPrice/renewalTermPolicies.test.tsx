import { render } from '@testing-library/react';
import dayjs from 'dayjs';
import type { ActiveProductAndRatePlanKey } from 'helpers/productCatalog';
import { getTestPricesAndPromotion } from './preContractInformationTestData';
import {
	getPromotionExpiryDate,
	getRenewalTermPolicy,
	promotionExpiryDateFormat,
} from './renewalTermPolicies';

const expectPolicy = (policy: JSX.Element | undefined) => {
	const { container } = render(policy);
	expect(container.textContent).toMatchSnapshot();
};

describe('getRenewalTermPolicyCopy', () => {
	beforeEach(() => {
		jest.useFakeTimers().setSystemTime(new Date(2026, 10, 30)); // Static test date for tests
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	it.each([
		{ productKey: 'Contribution', ratePlanKey: 'Monthly' },
		{ productKey: 'Contribution', ratePlanKey: 'Annual' },
		{ productKey: 'GuardianAdLite', ratePlanKey: 'Monthly' },
		{ productKey: 'SupporterPlus', ratePlanKey: 'Monthly' },
		{ productKey: 'SupporterPlus', ratePlanKey: 'Annual' },
		{ productKey: 'DigitalSubscription', ratePlanKey: 'Monthly' },
		{ productKey: 'DigitalSubscription', ratePlanKey: 'Annual' },
		{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'MonthlyPlus' },
		{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'QuarterlyPlus' },
		{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'AnnualPlus' },
		{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'MonthlyPlus' },
		{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'QuarterlyPlus' },
		{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'AnnualPlus' },
		{ productKey: 'HomeDelivery', ratePlanKey: 'EverydayPlus' },
		{ productKey: 'HomeDelivery', ratePlanKey: 'SixdayPlus' },
		{ productKey: 'HomeDelivery', ratePlanKey: 'WeekendPlus' },
		{ productKey: 'HomeDelivery', ratePlanKey: 'SaturdayPlus' },
		{ productKey: 'NationalDelivery', ratePlanKey: 'EverydayPlus' },
		{ productKey: 'NationalDelivery', ratePlanKey: 'SixdayPlus' },
		{ productKey: 'NationalDelivery', ratePlanKey: 'WeekendPlus' },
		{ productKey: 'SubscriptionCard', ratePlanKey: 'EverydayPlus' },
		{ productKey: 'SubscriptionCard', ratePlanKey: 'SixdayPlus' },
		{ productKey: 'SubscriptionCard', ratePlanKey: 'WeekendPlus' },
		{ productKey: 'SubscriptionCard', ratePlanKey: 'SaturdayPlus' },
	] satisfies ActiveProductAndRatePlanKey[])(
		'renewal term for product:$productKey ratePlan:$ratePlanKey',
		(productAndRatePlan) => {
			const { fullPrice } = getTestPricesAndPromotion(
				productAndRatePlan.productKey,
				productAndRatePlan.ratePlanKey,
			);
			const result = getRenewalTermPolicy(productAndRatePlan, fullPrice);
			expectPolicy(result);
		},
	);

	it.each([
		{ productKey: 'SupporterPlus', ratePlanKey: 'Monthly' },
		{ productKey: 'SupporterPlus', ratePlanKey: 'Annual' },
		{ productKey: 'DigitalSubscription', ratePlanKey: 'Monthly' },
		{ productKey: 'DigitalSubscription', ratePlanKey: 'Annual' },
		{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'MonthlyPlus' },
		{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'QuarterlyPlus' },
		{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'AnnualPlus' },
		{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'MonthlyPlus' },
		{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'QuarterlyPlus' },
		{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'AnnualPlus' },
		{ productKey: 'HomeDelivery', ratePlanKey: 'EverydayPlus' },
		{ productKey: 'HomeDelivery', ratePlanKey: 'SixdayPlus' },
		{ productKey: 'HomeDelivery', ratePlanKey: 'WeekendPlus' },
		{ productKey: 'HomeDelivery', ratePlanKey: 'SaturdayPlus' },
		{ productKey: 'NationalDelivery', ratePlanKey: 'EverydayPlus' },
		{ productKey: 'NationalDelivery', ratePlanKey: 'SixdayPlus' },
		{ productKey: 'NationalDelivery', ratePlanKey: 'WeekendPlus' },
		{ productKey: 'SubscriptionCard', ratePlanKey: 'EverydayPlus' },
		{ productKey: 'SubscriptionCard', ratePlanKey: 'SixdayPlus' },
		{ productKey: 'SubscriptionCard', ratePlanKey: 'WeekendPlus' },
		{ productKey: 'SubscriptionCard', ratePlanKey: 'SaturdayPlus' },
	] satisfies ActiveProductAndRatePlanKey[])(
		'promotional renewal term for product:$productKey ratePlan:$ratePlanKey',
		(productAndRatePlan) => {
			const { productKey, ratePlanKey } = productAndRatePlan;
			const { fullPrice, promotion } = getTestPricesAndPromotion(
				productKey,
				ratePlanKey,
			);
			if (!promotion) {
				throw new Error(
					`Missing promotion for product ${productKey} rate plan: ${ratePlanKey}`,
				);
			}
			const result = getRenewalTermPolicy(
				productAndRatePlan,
				fullPrice,
				promotion,
			);
			expectPolicy(result);
		},
	);

	it.each([
		{ productKey: 'SupporterPlus', ratePlanKey: 'OneYearStudent' },
		{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'ThreeMonthGift' },
		{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'OneYearGift' },
		{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'ThreeMonthGift' },
		{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'OneYearGift' },
		{ productKey: 'HomeDelivery', ratePlanKey: 'Sunday' },
		{ productKey: 'SubscriptionCard', ratePlanKey: 'Sunday' },
	] satisfies ActiveProductAndRatePlanKey[])(
		'returns renewal term undefined for unsupported productKey:$productKey with ratePlan:$ratePlanKey',
		(productAndRatePlan) => {
			const { fullPrice } = getTestPricesAndPromotion(
				productAndRatePlan.productKey,
				productAndRatePlan.ratePlanKey,
			);
			const result = getRenewalTermPolicy(productAndRatePlan, fullPrice);
			expect(result).toBe(undefined);
		},
	);

	it.each([
		{ productKey: 'Contribution', ratePlanKey: 'Monthly' },
		{ productKey: 'Contribution', ratePlanKey: 'Annual' },
		{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'ThreeMonthGift' },
		{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'OneYearGift' },
		{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'ThreeMonthGift' },
		{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'OneYearGift' },
		{ productKey: 'HomeDelivery', ratePlanKey: 'Sunday' },
		{ productKey: 'SubscriptionCard', ratePlanKey: 'Sunday' },
	] satisfies ActiveProductAndRatePlanKey[])(
		'returns renewal term undefined for unsupported promotional productKey:$productKey with ratePlan:$ratePlanKey',
		(productAndRatePlan) => {
			const { fullPrice, promotion } = getTestPricesAndPromotion(
				productAndRatePlan.productKey,
				productAndRatePlan.ratePlanKey,
			);
			const result = getRenewalTermPolicy(
				productAndRatePlan,
				fullPrice,
				promotion,
			);
			expect(result).toBe(undefined);
		},
	);

	it.each([['Monthly'], ['Annual']] as const)(
		'adds contribution to discounted SupporterPlus %s renewal terms after discounting',
		(ratePlan) => {
			const contribution = 5;
			const { fullPrice, promotion } = getTestPricesAndPromotion(
				'SupporterPlus',
				ratePlan,
			);
			if (!promotion) {
				throw new Error(`Missing promotion for SupporterPlus ${ratePlan}`);
			}
			const result = getRenewalTermPolicy(
				{ productKey: 'SupporterPlus', ratePlanKey: ratePlan },
				fullPrice,
				promotion,
				contribution,
			);
			expectPolicy(result);
		},
	);

	const formatExpiry = (date: string) =>
		dayjs(date).format(promotionExpiryDateFormat);

	describe('getPromotionExpiryDate', () => {
		const startDate = dayjs('2026-12-01');
		const sixMonths = formatExpiry('2027-06-01');
		const oneYear = formatExpiry('2027-12-01');
		const weeklySixMonths = formatExpiry('2027-06-11');
		const weeklyAnnual = formatExpiry('2027-12-11');
		const homeDeliveryMon = formatExpiry('2027-06-04');
		const homeDeliverySat = formatExpiry('2027-06-05');
		const homeDeliverySun = formatExpiry('2027-06-06');
		const subsCardMon = formatExpiry('2027-06-10');
		const subsCardSat = formatExpiry('2027-06-12');
		const subsCardSun = formatExpiry('2027-06-13');

		beforeEach(() => {
			jest.useFakeTimers().setSystemTime(startDate.toDate());
		});

		afterEach(() => {
			jest.useRealTimers();
		});
		it.each([
			[{ productKey: 'SupporterPlus', ratePlanKey: 'Monthly' }, sixMonths],
			[{ productKey: 'SupporterPlus', ratePlanKey: 'Annual' }, oneYear],
			[
				{ productKey: 'DigitalSubscription', ratePlanKey: 'Monthly' },
				sixMonths,
			],
			[{ productKey: 'DigitalSubscription', ratePlanKey: 'Annual' }, oneYear],
			[
				{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'MonthlyPlus' },
				weeklySixMonths,
			],
			[
				{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'QuarterlyPlus' },
				weeklySixMonths,
			],
			[
				{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'AnnualPlus' },
				weeklyAnnual,
			],
			[
				{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'MonthlyPlus' },
				weeklySixMonths,
			],
			[
				{
					productKey: 'GuardianWeeklyRestOfWorld',
					ratePlanKey: 'QuarterlyPlus',
				},
				weeklySixMonths,
			],
			[
				{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'AnnualPlus' },
				weeklyAnnual,
			],
			[
				{ productKey: 'HomeDelivery', ratePlanKey: 'EverydayPlus' },
				homeDeliveryMon,
			],
			[
				{ productKey: 'HomeDelivery', ratePlanKey: 'SixdayPlus' },
				homeDeliveryMon,
			],
			[
				{ productKey: 'HomeDelivery', ratePlanKey: 'WeekendPlus' },
				homeDeliverySat,
			],
			[
				{ productKey: 'HomeDelivery', ratePlanKey: 'SaturdayPlus' },
				homeDeliverySat,
			],
			[{ productKey: 'HomeDelivery', ratePlanKey: 'Sunday' }, homeDeliverySun],
			[
				{ productKey: 'NationalDelivery', ratePlanKey: 'EverydayPlus' },
				homeDeliveryMon,
			],
			[
				{ productKey: 'NationalDelivery', ratePlanKey: 'SixdayPlus' },
				homeDeliveryMon,
			],
			[
				{ productKey: 'NationalDelivery', ratePlanKey: 'WeekendPlus' },
				homeDeliverySat,
			],
			[
				{ productKey: 'SubscriptionCard', ratePlanKey: 'EverydayPlus' },
				subsCardMon,
			],
			[
				{ productKey: 'SubscriptionCard', ratePlanKey: 'SixdayPlus' },
				subsCardMon,
			],
			[
				{ productKey: 'SubscriptionCard', ratePlanKey: 'WeekendPlus' },
				subsCardSat,
			],
			[
				{ productKey: 'SubscriptionCard', ratePlanKey: 'SaturdayPlus' },
				subsCardSat,
			],
			[{ productKey: 'SubscriptionCard', ratePlanKey: 'Sunday' }, subsCardSun],
		] satisfies Array<[ActiveProductAndRatePlanKey, string]>)(
			`calculate promotion expiry date for %j`,
			(productAndRatePlan, promoExpiryDate) => {
				const { productKey, ratePlanKey } = productAndRatePlan;
				const { promotion } = getTestPricesAndPromotion(
					productKey,
					ratePlanKey,
				);
				if (!promotion) {
					throw new Error(
						`Missing promotion for product ${productKey} rate plan: ${ratePlanKey}`,
					);
				}
				const result = getPromotionExpiryDate(
					productAndRatePlan,
					promotion.discount?.durationMonths ?? 0,
				);
				expect(result).toBe(promoExpiryDate);
			},
		);
	});
	describe('getPromotionExpiryDate (month end)', () => {
		const monthEndDate = dayjs('2026-08-31');
		const sixMonths = formatExpiry('2027-02-28');

		beforeEach(() => {
			jest.useFakeTimers().setSystemTime(monthEndDate.toDate());
		});

		afterEach(() => {
			jest.useRealTimers();
		});
		it.each([['SupporterPlus', 'Monthly', sixMonths]] as const)(
			`calculate promotion expiry date for product:%s rateplan:%s`,
			(...[product, ratePlan, promoExpiryDate]) => {
				const { promotion } = getTestPricesAndPromotion(product, ratePlan);
				if (!promotion) {
					throw new Error(
						`Missing promotion for product ${product} rate plan: ${ratePlan}`,
					);
				}
				const result = getPromotionExpiryDate(
					{ productKey: product, ratePlanKey: ratePlan },
					promotion.discount?.durationMonths ?? 0,
				);
				expect(result).toBe(promoExpiryDate);
			},
		);
	});
});
