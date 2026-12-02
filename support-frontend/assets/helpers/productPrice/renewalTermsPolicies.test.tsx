import { BillingPeriod } from '@modules/product/billingPeriod';
import { render, screen } from '@testing-library/react';
import dayjs from 'dayjs';
import { manageAccountLink } from 'helpers/legal';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { getDateWithOrdinal } from 'helpers/utilities/dateFormatting';
import { monthlyEquivalentPrice } from './monthlyEquivalentPrice';
import { getTestPricesAndPromotion } from './preContractInformationTestData';
import {
	getPromotionExpiryDate,
	getRenewalTermPolicy,
	promotionExpiryDateFormat,
} from './renewalTermPolicies';

const promotionExpiryDateFormat = 'dddd, MMMM D, YYYY';

const contributionMonthly = () =>
	`This payment auto-renews monthly until you cancel. You can cancel your auto-renewal at any time. We will attempt to take payment on the ${getDateWithOrdinal(
		new Date(),
	)} day of every month. Payments may take up to 6 days to be recorded in your bank account. To cancel or change how much you give, go to Manage My Account.`;
const contributionAnnual = () =>
	`This payment auto-renews annualy until you cancel. You can cancel your auto-renewal at any time. We will attempt to take payment on the ${getDateWithOrdinal(
		new Date(),
	)} day of every year. Payments may take up to 6 days to be recorded in your bank account. To cancel or change how much you give, go to Manage My Account.`;
const digitalAndPrintMonthly = (fullPrice: number) =>
	`Subscription auto-renews monthly. Pay £${fullPrice}/month, unless you cancel. We'll remind you every 6 months, 2 weeks before your renewal date.`;
const digitalAndPrintAnnual = (fullPrice: number) =>
	`Subscription auto-renews annually. Pay £${fullPrice}/year, unless you cancel. Equivalent to £${monthlyEquivalentPrice(
		fullPrice,
		BillingPeriod.Annual,
	)}/month. We'll remind you every year, 2 weeks before your renewal date.`;
const printQuarterly = (fullPrice: number) =>
	`Subscription auto-renews quarterly. Pay £${fullPrice}/quarter, unless you cancel. Equivalent to £${monthlyEquivalentPrice(
		fullPrice,
		BillingPeriod.Quarterly,
	)}/month for each quarter. We'll remind you every 6 months, 2 weeks before your renewal date.`;

const promoDigitalMonthly = (
	fullPrice: number,
	discountPrice: number,
	expiry: string,
) =>
	`Subscription auto-renews monthly. Pay £${discountPrice}/month for 6 months, then £${fullPrice}/month from ${expiry}, unless you cancel. We'll remind you 2 weeks before ${expiry} then every 6 months, 2 weeks before your renewal date.`;
const promoPrintMonthly = (
	fullPrice: number,
	discountPrice: number,
	expiry: string,
) =>
	`Subscription auto-renews monthly. Pay £${discountPrice}/month for the first 6 months, then £${fullPrice}/month from ${expiry}, unless you cancel. We'll remind you 2 weeks before ${expiry} then every 6 months, 2 weeks before your renewal date.`;
const promoPrintQuarterly = (
	fullPrice: number,
	discountPrice: number,
	expiry: string,
) =>
	`Subscription auto-renews quarterly. Pay £${discountPrice}/quarter for 2 quarters, then £${fullPrice}/quarter from ${expiry}, unless you cancel. Equivalent to £${monthlyEquivalentPrice(
		discountPrice,
		BillingPeriod.Quarterly,
	)}/month for 2 quarters, then £${monthlyEquivalentPrice(
		fullPrice,
		BillingPeriod.Quarterly,
	)}/month for each quarter after. We'll remind you 2 weeks before ${expiry} then every 6 months, 2 weeks before your renewal date.`;

const promotionAnnual = (
	fullPrice: number,
	discountPrice: number,
	expiry: string,
) =>
	`Subscription auto-renews annually. Pay £${discountPrice}/year for 1 year, then £${fullPrice}/year from ${expiry}, unless you cancel. Equivalent to £${monthlyEquivalentPrice(
		discountPrice,
		BillingPeriod.Annual,
	)}/month for 1 year, then £${monthlyEquivalentPrice(
		fullPrice,
		BillingPeriod.Annual,
	)}/month for each year after. We'll remind you every year, 2 weeks before your renewal date.`;

describe('getRenewalTermPolicyCopy', () => {
	it.each([
		['Monthly', contributionMonthly],
		['Annual', contributionAnnual],
	] as const)(
		'renewal term for product:Contribution ratePlan:%s',
		(ratePlan, policy) => {
			const { fullPrice } = getTestPricesAndPromotion('Contribution', ratePlan);
			const result = getRenewalTermPolicy('Contribution', ratePlan, fullPrice);
			const { container } = render(<>{result}</>);
			expect(container.textContent).toBe(policy());
			expect(
				screen.getByRole('link', { name: 'Manage My Account' }),
			).toHaveAttribute('href', manageAccountLink);
		},
	);

	it.each([
		['GuardianAdLite', 'Monthly', digitalAndPrintMonthly],
		['SupporterPlus', 'Monthly', digitalAndPrintMonthly],
		['SupporterPlus', 'Annual', digitalAndPrintAnnual],
		['DigitalSubscription', 'Monthly', digitalAndPrintMonthly],
		['DigitalSubscription', 'Annual', digitalAndPrintAnnual],
		['GuardianWeeklyDomestic', 'MonthlyPlus', digitalAndPrintMonthly],
		['GuardianWeeklyDomestic', 'QuarterlyPlus', printQuarterly],
		['GuardianWeeklyDomestic', 'AnnualPlus', digitalAndPrintAnnual],
		['GuardianWeeklyRestOfWorld', 'MonthlyPlus', digitalAndPrintMonthly],
		['GuardianWeeklyRestOfWorld', 'QuarterlyPlus', printQuarterly],
		['GuardianWeeklyRestOfWorld', 'AnnualPlus', digitalAndPrintAnnual],
		['HomeDelivery', 'EverydayPlus', digitalAndPrintMonthly],
		['HomeDelivery', 'SixdayPlus', digitalAndPrintMonthly],
		['HomeDelivery', 'WeekendPlus', digitalAndPrintMonthly],
		['HomeDelivery', 'SaturdayPlus', digitalAndPrintMonthly],
		['HomeDelivery', 'Sunday', digitalAndPrintMonthly],
		['NationalDelivery', 'EverydayPlus', digitalAndPrintMonthly],
		['NationalDelivery', 'SixdayPlus', digitalAndPrintMonthly],
		['NationalDelivery', 'WeekendPlus', digitalAndPrintMonthly],
		['NationalDelivery', 'SaturdayPlus', digitalAndPrintMonthly],
		['NationalDelivery', 'Sunday', digitalAndPrintMonthly],
		['SubscriptionCard', 'EverydayPlus', digitalAndPrintMonthly],
		['SubscriptionCard', 'SixdayPlus', digitalAndPrintMonthly],
		['SubscriptionCard', 'WeekendPlus', digitalAndPrintMonthly],
		['SubscriptionCard', 'SaturdayPlus', digitalAndPrintMonthly],
		['SubscriptionCard', 'Sunday', digitalAndPrintMonthly],
	] as const)(
		'renewal term for product:%s ratePlan:%s',
		(product, ratePlan, policy) => {
			const { fullPrice } = getTestPricesAndPromotion(product, ratePlan);
			const result =
				getRenewalTermPolicy(
					product as ActiveProductKey,
					ratePlan as ActiveRatePlanKey,
					fullPrice,
				) ?? '';
			expect(result).toBe(policy(fullPrice));
		},
	);

	it.each([
		['GuardianAdLite', 'Monthly', promoDigitalMonthly],
		['SupporterPlus', 'Monthly', promoDigitalMonthly],
		['SupporterPlus', 'Annual', promotionAnnual],
		['DigitalSubscription', 'Monthly', promoDigitalMonthly],
		['DigitalSubscription', 'Annual', promotionAnnual],
		['GuardianWeeklyDomestic', 'MonthlyPlus', promoPrintMonthly],
		['GuardianWeeklyDomestic', 'QuarterlyPlus', promoPrintQuarterly],
		['GuardianWeeklyDomestic', 'AnnualPlus', promotionAnnual],
		['GuardianWeeklyRestOfWorld', 'MonthlyPlus', promoPrintMonthly],
		['GuardianWeeklyRestOfWorld', 'QuarterlyPlus', promoPrintQuarterly],
		['GuardianWeeklyRestOfWorld', 'AnnualPlus', promotionAnnual],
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
			const { fullPrice, discountedPrice, promotion } =
				getTestPricesAndPromotion(product, ratePlan);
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
			const expiry = getPromotionExpiryDate(
				product,
				ratePlan,
				promotion.discount?.durationMonths ?? 0,
			);
			expect(result).toBe(policy(fullPrice, discountedPrice, expiry));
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
		['Annual', promotionAnnual],
	] as const)(
		'adds contribution to discounted SupporterPlus %s renewal terms after discounting',
		(ratePlan, policy) => {
			const contribution = 5;
			const { fullPrice, discountedPrice, promotion } =
				getTestPricesAndPromotion('SupporterPlus', ratePlan);
			if (!promotion) {
				throw new Error(`Missing promotion for SupporterPlus ${ratePlan}`);
			}
			const expiry = getPromotionExpiryDate(
				'SupporterPlus',
				ratePlan,
				promotion.discount?.durationMonths ?? 0,
			);

			const result = getRenewalTermPolicy(
				'SupporterPlus',
				ratePlan,
				fullPrice,
				promotion,
				contribution,
			);
			expect(result).toBe(
				policy(
					fullPrice + contribution,
					discountedPrice + contribution,
					expiry,
				),
			);
		},
	);
	const formatExpiry = (date: string) =>
		dayjs(date).format(promotionExpiryDateFormat);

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
