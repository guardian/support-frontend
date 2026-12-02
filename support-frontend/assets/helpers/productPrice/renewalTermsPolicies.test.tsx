import { BillingPeriod } from '@modules/product/billingPeriod';
import { render, screen } from '@testing-library/react';
import dayjs from 'dayjs';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import type { ActivePaperProductOptions } from 'helpers/productCatalogToProductOption';
import { formatUserDate } from 'helpers/utilities/dateConversions';
import { monthlyEquivalentPrice } from './monthlyEquivalentPrice';
import { getTestPricesAndPromotion } from './preContractInformationTestData';
import {
	getFirstDeliveryDateInclDigitalSubscription,
	getPromotionExpiryDate,
	getRenewalTermPolicy,
	promotionExpiryDateFormat,
} from './renewalTermPolicies';

type RenewalTestProps = {
	fullPrice: number;
	discountPrice: number;
	expiryDate: string;
	deliveryDate: string;
};
const contributionMonthly = () =>
	`This payment auto-renews monthly until you cancel. You can cancel your auto-renewal at any time. We will attempt to take payment on the 30th day of every month. Payments may take up to 6 days to be recorded in your bank account. To cancel or change how much you give, go to Manage My Account.`;
const contributionAnnual = () =>
	`This payment auto-renews every year until you cancel. You can cancel your auto-renewal at any time. We will attempt to take payment on the 30th day of November every year. Payments may take up to 6 days to be recorded in your bank account. To cancel or change how much you give, go to Manage My Account.`;

const digitalMonthly = (test: RenewalTestProps) =>
	`Subscription auto-renews monthly. Pay £${test.fullPrice}/month, unless you cancel. We'll remind you every 6 months, 1 week before your subscription auto-renews. To stop auto-renewal, cancel via Manage My Account before your next renewal date.`;
const printMonthly = (test: RenewalTestProps) =>
	`Subscription auto-renews monthly. Your first payment will be taken on ${test.deliveryDate}. You'll pay £${test.fullPrice}/month, unless you cancel. We'll remind you every 6 months, 1 week before your subscription auto-renews. To stop auto-renewal, cancel via Manage My Account before your next renewal date.`;
const digitalAnnual = (test: RenewalTestProps) =>
	`Subscription auto-renews annually. Pay £${
		test.fullPrice
	}/year, unless you cancel (if payments were due monthly this would be £${monthlyEquivalentPrice(
		test.fullPrice,
		BillingPeriod.Annual,
	)}/month). We'll send you a reminder 14 and 7 days before each renewal. To stop auto-renewal, cancel via Manage My Account before your next renewal date.`;
const printAnnual = (test: RenewalTestProps) =>
	`Subscription auto-renews annually. Your first payment will be taken on ${
		test.deliveryDate
	}. You'll pay £${
		test.fullPrice
	}/year, unless you cancel (if payments were due monthly this would be £${monthlyEquivalentPrice(
		test.fullPrice,
		BillingPeriod.Annual,
	)}/month). We'll send you a reminder 14 and 7 days before each renewal. To stop auto-renewal, cancel via Manage My Account before your next renewal date.`;
const printQuarterly = (test: RenewalTestProps) =>
	`Subscription auto-renews quarterly. Your first payment will be taken on ${
		test.deliveryDate
	}. You'll pay £${
		test.fullPrice
	}/quarter, unless you cancel (if payments were due monthly this would be £${monthlyEquivalentPrice(
		test.fullPrice,
		BillingPeriod.Quarterly,
	)}/month). We'll remind you every 6 months, 1 week before your subscription auto-renews. To stop auto-renewal, cancel via Manage My Account before your next renewal date.`;

const promoDigitalMonthly = (test: RenewalTestProps) =>
	`Subscription auto-renews monthly. Pay £${test.discountPrice}/month for 6 months, then £${test.fullPrice}/month from ${test.expiryDate}, unless you cancel. We'll remind you 1 week before your first higher payment, then every 6 months, 1 week before your subscription auto-renews. To stop auto-renewal, cancel via Manage My Account before your next renewal date.`;
const promoPrintMonthly = (test: RenewalTestProps) =>
	`Subscription auto-renews monthly. Your first payment will be taken on ${test.deliveryDate}. You'll pay £${test.discountPrice}/month for 6 months, then £${test.fullPrice}/month from ${test.expiryDate}, unless you cancel. We'll remind you 1 week before your first higher payment, then every 6 months, 1 week before your subscription auto-renews. To stop auto-renewal, cancel via Manage My Account before your next renewal date.`;
const promoPrintQuarterly = (test: RenewalTestProps) =>
	`Subscription auto-renews quarterly. Your first payment will be taken on ${
		test.deliveryDate
	}. You'll pay £${test.discountPrice}/quarter for 2 quarters, then £${
		test.fullPrice
	}/quarter from ${
		test.expiryDate
	}, unless you cancel (if payments were due monthly this would be £${monthlyEquivalentPrice(
		test.discountPrice,
		BillingPeriod.Quarterly,
	)}/month for 2 quarters, then £${monthlyEquivalentPrice(
		test.fullPrice,
		BillingPeriod.Quarterly,
	)}/month). We'll remind you 1 week before your first higher payment, then every 6 months, 1 week before your subscription auto-renews. To stop auto-renewal, cancel via Manage My Account before your next renewal date.`;

const promoDigitalAnnual = (test: RenewalTestProps) =>
	`Subscription auto-renews annually. Pay £${
		test.discountPrice
	}/year for 1 year, then £${test.fullPrice}/year from ${
		test.expiryDate
	}, unless you cancel (if payments were due monthly this would be £${monthlyEquivalentPrice(
		test.discountPrice,
		BillingPeriod.Annual,
	)}/month for 1 year, then £${monthlyEquivalentPrice(
		test.fullPrice,
		BillingPeriod.Annual,
	)}/month). We'll send you a reminder 14 and 7 days before each renewal. To stop auto-renewal, cancel via Manage My Account before your next renewal date.`;

const promoPrintAnnual = (test: RenewalTestProps) =>
	`Subscription auto-renews annually. Your first payment will be taken on ${
		test.deliveryDate
	}. You'll pay £${test.discountPrice}/year for 1 year, then £${
		test.fullPrice
	}/year from ${
		test.expiryDate
	}, unless you cancel (if payments were due monthly this would be £${monthlyEquivalentPrice(
		test.discountPrice,
		BillingPeriod.Annual,
	)}/month for 1 year, then £${monthlyEquivalentPrice(
		test.fullPrice,
		BillingPeriod.Annual,
	)}/month). We'll send you a reminder 14 and 7 days before each renewal. To stop auto-renewal, cancel via Manage My Account before your next renewal date.`;

const expectPolicy = (
	policy: JSX.Element | undefined,
	copy?: string,
	termsLink?: string,
) => {
	if (copy === undefined) {
		expect(policy).toBeUndefined();
		return;
	}

	const { container } = render(policy);
	expect(container.textContent).toMatchSnapshot();
	expect(container.textContent).toBe(copy);
	if (termsLink) {
		expect(
			screen.getByRole('link', { name: /^(here|terms|Terms & Conditions)$/ }),
		).toHaveAttribute('href', termsLink);
	}
};

describe('getRenewalTermPolicyCopy', () => {
	beforeEach(() => {
		jest.useFakeTimers().setSystemTime(new Date(2026, 10, 30)); // Static test date for tests
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	it.each([
		['Contribution', 'Monthly', contributionMonthly],
		['Contribution', 'Annual', contributionAnnual],
		['GuardianAdLite', 'Monthly', digitalMonthly],
		['SupporterPlus', 'Monthly', digitalMonthly],
		['SupporterPlus', 'Annual', digitalAnnual],
		['DigitalSubscription', 'Monthly', digitalMonthly],
		['DigitalSubscription', 'Annual', digitalAnnual],
		['GuardianWeeklyDomestic', 'MonthlyPlus', printMonthly],
		['GuardianWeeklyDomestic', 'QuarterlyPlus', printQuarterly],
		['GuardianWeeklyDomestic', 'AnnualPlus', printAnnual],
		['GuardianWeeklyRestOfWorld', 'MonthlyPlus', printMonthly],
		['GuardianWeeklyRestOfWorld', 'QuarterlyPlus', printQuarterly],
		['GuardianWeeklyRestOfWorld', 'AnnualPlus', printAnnual],
		['HomeDelivery', 'EverydayPlus', printMonthly],
		['HomeDelivery', 'SixdayPlus', printMonthly],
		['HomeDelivery', 'WeekendPlus', printMonthly],
		['HomeDelivery', 'SaturdayPlus', printMonthly],
		['HomeDelivery', 'Sunday', printMonthly],
		['NationalDelivery', 'EverydayPlus', printMonthly],
		['NationalDelivery', 'SixdayPlus', printMonthly],
		['NationalDelivery', 'WeekendPlus', printMonthly],
		['NationalDelivery', 'SaturdayPlus', printMonthly],
		['NationalDelivery', 'Sunday', printMonthly],
		['SubscriptionCard', 'EverydayPlus', printMonthly],
		['SubscriptionCard', 'SixdayPlus', printMonthly],
		['SubscriptionCard', 'WeekendPlus', printMonthly],
		['SubscriptionCard', 'SaturdayPlus', printMonthly],
		['SubscriptionCard', 'Sunday', printMonthly],
	] as const)(
		'renewal term for product:%s ratePlan:%s',
		(product, ratePlan, policy) => {
			const { fullPrice } = getTestPricesAndPromotion(product, ratePlan);
			const deliveryDate = formatUserDate(
				getFirstDeliveryDateInclDigitalSubscription(
					product,
					ratePlan as ActivePaperProductOptions,
				) ?? new Date(),
			);
			const result = getRenewalTermPolicy(
				product as ActiveProductKey,
				ratePlan as ActiveRatePlanKey,
				fullPrice,
			);
			expectPolicy(
				result,
				product === 'Contribution'
					? policy()
					: policy({
							fullPrice,
							discountPrice: fullPrice,
							expiryDate: deliveryDate,
							deliveryDate,
					  }),
			);
		},
	);

	it.each([
		['GuardianAdLite', 'Monthly', promoDigitalMonthly],
		['SupporterPlus', 'Monthly', promoDigitalMonthly],
		['SupporterPlus', 'Annual', promoDigitalAnnual],
		['DigitalSubscription', 'Monthly', promoDigitalMonthly],
		['DigitalSubscription', 'Annual', promoDigitalAnnual],
		['GuardianWeeklyDomestic', 'MonthlyPlus', promoPrintMonthly],
		['GuardianWeeklyDomestic', 'QuarterlyPlus', promoPrintQuarterly],
		['GuardianWeeklyDomestic', 'AnnualPlus', promoPrintAnnual],
		['GuardianWeeklyRestOfWorld', 'MonthlyPlus', promoPrintMonthly],
		['GuardianWeeklyRestOfWorld', 'QuarterlyPlus', promoPrintQuarterly],
		['GuardianWeeklyRestOfWorld', 'AnnualPlus', promoPrintAnnual],
		['HomeDelivery', 'EverydayPlus', promoPrintMonthly],
		['HomeDelivery', 'SixdayPlus', promoPrintMonthly],
		['HomeDelivery', 'WeekendPlus', promoPrintMonthly],
		['HomeDelivery', 'SaturdayPlus', promoPrintMonthly],
		['HomeDelivery', 'Sunday', promoPrintMonthly],
		['NationalDelivery', 'EverydayPlus', promoPrintMonthly],
		['NationalDelivery', 'SixdayPlus', promoPrintMonthly],
		['NationalDelivery', 'WeekendPlus', promoPrintMonthly],
		['NationalDelivery', 'SaturdayPlus', promoPrintMonthly],
		['NationalDelivery', 'Sunday', promoPrintMonthly],
		['SubscriptionCard', 'EverydayPlus', promoPrintMonthly],
		['SubscriptionCard', 'SixdayPlus', promoPrintMonthly],
		['SubscriptionCard', 'WeekendPlus', promoPrintMonthly],
		['SubscriptionCard', 'SaturdayPlus', promoPrintMonthly],
		['SubscriptionCard', 'Sunday', promoPrintMonthly],
	] as const)(
		'promotional renewal term for product:%s ratePlan:%s',
		(product, ratePlan, policy) => {
			const {
				fullPrice,
				discountedPrice: discountPrice,
				promotion,
			} = getTestPricesAndPromotion(product, ratePlan);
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
			const expiryDate = getPromotionExpiryDate(
				product,
				ratePlan,
				promotion.discount?.durationMonths ?? 0,
			);
			const deliveryDate = formatUserDate(
				getFirstDeliveryDateInclDigitalSubscription(
					product,
					ratePlan as ActivePaperProductOptions,
				) ?? new Date(),
			);
			expectPolicy(
				result,
				policy({
					fullPrice,
					discountPrice,
					expiryDate,
					deliveryDate,
				}),
			);
		},
	);

	it.each([
		['SupporterPlus', 'OneYearStudent'],
		['GuardianWeeklyDomestic', 'ThreeMonthGift'],
		['GuardianWeeklyDomestic', 'OneYearGift'],
		['GuardianWeeklyRestOfWorld', 'ThreeMonthGift'],
		['GuardianWeeklyRestOfWorld', 'OneYearGift'],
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

	it.each([
		['Monthly', promoDigitalMonthly],
		['Annual', promoDigitalAnnual],
	] as const)(
		'adds contribution to discounted SupporterPlus %s renewal terms after discounting',
		(ratePlan, policy) => {
			const contribution = 5;
			const { fullPrice, discountedPrice, promotion } =
				getTestPricesAndPromotion('SupporterPlus', ratePlan);
			if (!promotion) {
				throw new Error(`Missing promotion for SupporterPlus ${ratePlan}`);
			}
			const expiryDate = getPromotionExpiryDate(
				'SupporterPlus',
				ratePlan,
				promotion.discount?.durationMonths ?? 0,
			);
			const deliveryDate = formatUserDate(
				getFirstDeliveryDateInclDigitalSubscription(
					'SupporterPlus',
					ratePlan as ActivePaperProductOptions,
				) ?? new Date(),
			);
			const result = getRenewalTermPolicy(
				'SupporterPlus',
				ratePlan,
				fullPrice,
				promotion,
				contribution,
			);
			expectPolicy(
				result,
				policy({
					fullPrice: fullPrice + contribution,
					discountPrice: discountedPrice + contribution,
					expiryDate,
					deliveryDate,
				}),
			);
		},
	);

	const formatExpiry = (date: string) =>
		dayjs(date).format(promotionExpiryDateFormat);

	describe('getPromotionExpiryDate', () => {
		const startDate = dayjs('2026-12-01');
		const sixMonths = formatExpiry('2027-06-01');
		const sixMonthsPlus15days = formatExpiry('2027-06-16');
		const oneYear = formatExpiry('2027-12-01');
		const oneYearPlus15days = formatExpiry('2027-12-16');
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
			['GuardianAdLite', 'Monthly', sixMonthsPlus15days],
			['SupporterPlus', 'Monthly', sixMonths],
			['SupporterPlus', 'Annual', oneYear],
			['DigitalSubscription', 'Monthly', sixMonthsPlus15days],
			['DigitalSubscription', 'Annual', oneYearPlus15days],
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
