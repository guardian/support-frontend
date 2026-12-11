import { render } from '@testing-library/react';
import dayjs from 'dayjs';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { adLiteDeliveryDayAdjustment } from 'pages/[countryGroupId]/checkout/helpers/deliveryDays';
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
		['Contribution', 'Monthly'],
		['Contribution', 'Annual'],
		['GuardianAdLite', 'Monthly'],
		['SupporterPlus', 'Monthly'],
		['SupporterPlus', 'Annual'],
		['DigitalSubscription', 'Monthly'],
		['DigitalSubscription', 'Annual'],
		['GuardianWeeklyDomestic', 'MonthlyPlus'],
		['GuardianWeeklyDomestic', 'QuarterlyPlus'],
		['GuardianWeeklyDomestic', 'AnnualPlus'],
		['GuardianWeeklyRestOfWorld', 'MonthlyPlus'],
		['GuardianWeeklyRestOfWorld', 'QuarterlyPlus'],
		['GuardianWeeklyRestOfWorld', 'AnnualPlus'],
		['HomeDelivery', 'EverydayPlus'],
		['HomeDelivery', 'SixdayPlus'],
		['HomeDelivery', 'WeekendPlus'],
		['HomeDelivery', 'SaturdayPlus'],
		['NationalDelivery', 'EverydayPlus'],
		['NationalDelivery', 'SixdayPlus'],
		['NationalDelivery', 'WeekendPlus'],
		['NationalDelivery', 'SaturdayPlus'],
		['SubscriptionCard', 'EverydayPlus'],
		['SubscriptionCard', 'SixdayPlus'],
		['SubscriptionCard', 'WeekendPlus'],
		['SubscriptionCard', 'SaturdayPlus'],
	] as const)(
		'renewal term for product:%s ratePlan:%s',
		(product, ratePlan) => {
			const { fullPrice } = getTestPricesAndPromotion(product, ratePlan);
			const result = getRenewalTermPolicy(
				product as ActiveProductKey,
				ratePlan as ActiveRatePlanKey,
				fullPrice,
			);
			expectPolicy(result);
		},
	);

	it.each([
		['GuardianAdLite', 'Monthly'],
		['SupporterPlus', 'Monthly'],
		['SupporterPlus', 'Annual'],
		['DigitalSubscription', 'Monthly'],
		['DigitalSubscription', 'Annual'],
		['GuardianWeeklyDomestic', 'MonthlyPlus'],
		['GuardianWeeklyDomestic', 'QuarterlyPlus'],
		['GuardianWeeklyDomestic', 'AnnualPlus'],
		['GuardianWeeklyRestOfWorld', 'MonthlyPlus'],
		['GuardianWeeklyRestOfWorld', 'QuarterlyPlus'],
		['GuardianWeeklyRestOfWorld', 'AnnualPlus'],
		['HomeDelivery', 'EverydayPlus'],
		['HomeDelivery', 'SixdayPlus'],
		['HomeDelivery', 'WeekendPlus'],
		['HomeDelivery', 'SaturdayPlus'],
		['NationalDelivery', 'EverydayPlus'],
		['NationalDelivery', 'SixdayPlus'],
		['NationalDelivery', 'WeekendPlus'],
		['NationalDelivery', 'SaturdayPlus'],
		['SubscriptionCard', 'EverydayPlus'],
		['SubscriptionCard', 'SixdayPlus'],
		['SubscriptionCard', 'WeekendPlus'],
		['SubscriptionCard', 'SaturdayPlus'],
	] as const)(
		'promotional renewal term for product:%s ratePlan:%s',
		(product, ratePlan) => {
			const { fullPrice, promotion } = getTestPricesAndPromotion(
				product,
				ratePlan,
			);
			if (!promotion) {
				throw new Error(
					`Missing promotion for product ${product} rate plan: ${ratePlan}`,
				);
			}
			const result = getRenewalTermPolicy(
				product,
				ratePlan,
				fullPrice,
				promotion,
			);
			expectPolicy(result);
		},
	);

	it.each([
		['SupporterPlus', 'OneYearStudent'],
		['GuardianWeeklyDomestic', 'ThreeMonthGift'],
		['GuardianWeeklyDomestic', 'OneYearGift'],
		['GuardianWeeklyRestOfWorld', 'ThreeMonthGift'],
		['GuardianWeeklyRestOfWorld', 'OneYearGift'],
		['HomeDelivery', 'Sunday'],
		['NationalDelivery', 'Sunday'],
		['SubscriptionCard', 'Sunday'],
	] as const)(
		'returns renewal term undefined for unsupported productKey:%s with ratePlan:%s',
		(product, ratePlan) => {
			const { fullPrice } = getTestPricesAndPromotion(product, ratePlan);
			const result = getRenewalTermPolicy(product, ratePlan, fullPrice);
			expect(result).toBe(undefined);
		},
	);

	it.each([
		['Contribution', 'Monthly'],
		['Contribution', 'Annual'],
		['GuardianWeeklyDomestic', 'ThreeMonthGift'],
		['GuardianWeeklyDomestic', 'OneYearGift'],
		['GuardianWeeklyRestOfWorld', 'ThreeMonthGift'],
		['GuardianWeeklyRestOfWorld', 'OneYearGift'],
		['HomeDelivery', 'Sunday'],
		['NationalDelivery', 'Sunday'],
		['SubscriptionCard', 'Sunday'],
	] as const)(
		'returns renewal term undefined for unsupported promotional productKey:%s with ratePlan:%s',
		(product, ratePlan) => {
			const { fullPrice, promotion } = getTestPricesAndPromotion(
				product,
				ratePlan,
			);
			const result = getRenewalTermPolicy(
				product,
				ratePlan,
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
				'SupporterPlus',
				ratePlan,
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
		const sixMonthsAdLiteDate = startDate
			.add(6, 'months')
			.add(adLiteDeliveryDayAdjustment, 'day');
		const sixMonthsAdLite = formatExpiry(
			sixMonthsAdLiteDate.format('YYYY-MM-DD'),
		);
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
			['GuardianAdLite', 'Monthly', sixMonthsAdLite],
			['SupporterPlus', 'Monthly', sixMonths],
			['SupporterPlus', 'Annual', oneYear],
			['DigitalSubscription', 'Monthly', sixMonths],
			['DigitalSubscription', 'Annual', oneYear],
			['GuardianWeeklyDomestic', 'MonthlyPlus', weeklySixMonths],
			['GuardianWeeklyDomestic', 'QuarterlyPlus', weeklySixMonths],
			['GuardianWeeklyDomestic', 'AnnualPlus', weeklyAnnual],
			['GuardianWeeklyRestOfWorld', 'MonthlyPlus', weeklySixMonths],
			['GuardianWeeklyRestOfWorld', 'QuarterlyPlus', weeklySixMonths],
			['GuardianWeeklyRestOfWorld', 'AnnualPlus', weeklyAnnual],
			['HomeDelivery', 'EverydayPlus', homeDeliveryMon],
			['HomeDelivery', 'SixdayPlus', homeDeliveryMon],
			['HomeDelivery', 'WeekendPlus', homeDeliverySat],
			['HomeDelivery', 'SaturdayPlus', homeDeliverySat],
			['HomeDelivery', 'Sunday', homeDeliverySun],
			['NationalDelivery', 'EverydayPlus', homeDeliveryMon],
			['NationalDelivery', 'SixdayPlus', homeDeliveryMon],
			['NationalDelivery', 'WeekendPlus', homeDeliverySat],
			['NationalDelivery', 'SaturdayPlus', homeDeliverySat],
			['NationalDelivery', 'Sunday', homeDeliverySun],
			['SubscriptionCard', 'EverydayPlus', subsCardMon],
			['SubscriptionCard', 'SixdayPlus', subsCardMon],
			['SubscriptionCard', 'WeekendPlus', subsCardSat],
			['SubscriptionCard', 'SaturdayPlus', subsCardSat],
			['SubscriptionCard', 'Sunday', subsCardSun],
		] as const)(
			`calculate promotion expiry date for product:%s rateplan:%s`,
			(...[product, ratePlan, promoExpiryDate]) => {
				const { promotion } = getTestPricesAndPromotion(product, ratePlan);
				if (!promotion) {
					throw new Error(
						`Missing promotion for product ${product} rate plan: ${ratePlan}`,
					);
				}
				const result = getPromotionExpiryDate(
					product,
					ratePlan,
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
					product,
					ratePlan,
					promotion.discount?.durationMonths ?? 0,
				);
				expect(result).toBe(promoExpiryDate);
			},
		);
	});
});
