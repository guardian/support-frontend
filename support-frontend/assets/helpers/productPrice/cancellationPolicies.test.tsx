import { render, screen } from '@testing-library/react';
import {
	digitalPlusTermsLink,
	guardianAdLiteTermsLink,
	guardianWeeklyTermsLink,
	manageAccountLink,
	observerLinks,
	paperTermsLink,
	supporterPlusTermsLink,
} from 'helpers/legal';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { getCancellationPolicy } from './cancellationPolicies';
import {
	getTestDiscountPrice,
	getTestPricesAndPromotion,
} from './preContractInformationTestData';

const digitalMonthly =
	'Cancel anytime, via your account. Cancel within 14 days of sign-up and receive a full refund. See more about your cooling-off rights in your full pre-contract information here.';
const digitalAnnual = `Cancel anytime, via your account. Cancel within 14 days of sign-up or each renewal and receive a full refund of your last payment. See more about your cooling-off rights in your full pre-contract information here.`;
const studentAnnual =
	'This subscription does not auto-renew. If you cancel within 14 days of sign-up, you will receive a full refund and your subscription will stop immediately. To cancel, go to Manage My Account or see our terms.';
const printDelivery =
	'Cancel anytime, via your account. Cancel within 14 days of receiving your first issue and receive a full refund. See more about your cooling-off rights in your full pre-contract information here.';
const printSubscription =
	'Cancel anytime, via your account. Cancel within 14 days of receiving your subscription card and receive a full refund. See more about your cooling-off rights in your full pre-contract information here.';
const printGift =
	"This subscription does not auto-renew. If you cancel within 14 days of sign-up, you'll receive a full refund and your subscription will stop immediately. To cancel contact Customer Service.";
const promotionDigitalMonthly = (firstPayment: number) =>
	`Cancel anytime, via your account. Cancel within 14 days of sign-up or your first payment at £${firstPayment} and receive a full refund of your last payment. See more about your cooling-off rights in your full pre-contract information here.`;
const promotionPrintDelivery = (firstPayment: number) =>
	`Cancel anytime, via your account. Cancel within 14 days of receiving your first issue or your first payment at £${firstPayment} and receive a full refund of that payment. See more about your cooling-off rights in your full pre-contract information here.`;
const promotionPrintSubscription = (firstPayment: number) =>
	`Cancel anytime, via your account. Cancel within 14 days of receiving your subscription card or your first payment at £${firstPayment} and receive a full refund of that payment. See more about your cooling-off rights in your full pre-contract information here.`;

type PolicyCase = readonly [
	product: ActiveProductKey,
	ratePlan: ActiveRatePlanKey,
	copy: string | undefined,
	promotionalCopy: string | undefined,
	termsLink: string | undefined,
];

const policyCases: PolicyCase[] = [
	['Contribution', 'Monthly', undefined, undefined, undefined],
	['Contribution', 'Annual', undefined, undefined, undefined],
	['OneTimeContribution', 'OneTime', undefined, undefined, undefined],
	[
		'GuardianAdLite',
		'Monthly',
		digitalMonthly,
		promotionDigitalMonthly(getTestDiscountPrice('GuardianAdLite', 'Monthly')),
		guardianAdLiteTermsLink,
	],
	['GuardianAdLite', 'Annual', undefined, undefined, undefined],
	[
		'SupporterPlus',
		'Monthly',
		digitalMonthly,
		promotionDigitalMonthly(getTestDiscountPrice('SupporterPlus', 'Monthly')),
		supporterPlusTermsLink,
	],
	[
		'SupporterPlus',
		'Annual',
		digitalAnnual,
		digitalAnnual,
		supporterPlusTermsLink,
	],
	[
		'SupporterPlus',
		'OneYearStudent',
		studentAnnual,
		studentAnnual,
		supporterPlusTermsLink,
	],
	[
		'DigitalSubscription',
		'Monthly',
		digitalMonthly,
		promotionDigitalMonthly(
			getTestDiscountPrice('DigitalSubscription', 'Monthly'),
		),
		digitalPlusTermsLink,
	],
	[
		'DigitalSubscription',
		'Annual',
		digitalAnnual,
		digitalAnnual,
		digitalPlusTermsLink,
	],
	['DigitalSubscription', 'ThreeMonthGift', undefined, undefined, undefined],
	['DigitalSubscription', 'OneYearGift', undefined, undefined, undefined],
	[
		'GuardianWeeklyDomestic',
		'MonthlyPlus',
		printDelivery,
		promotionPrintDelivery(
			getTestDiscountPrice('GuardianWeeklyDomestic', 'MonthlyPlus'),
		),
		guardianWeeklyTermsLink,
	],
	[
		'GuardianWeeklyDomestic',
		'QuarterlyPlus',
		printDelivery,
		promotionPrintDelivery(
			getTestDiscountPrice('GuardianWeeklyDomestic', 'QuarterlyPlus'),
		),
		guardianWeeklyTermsLink,
	],
	[
		'GuardianWeeklyDomestic',
		'AnnualPlus',
		printDelivery,
		promotionPrintDelivery(
			getTestDiscountPrice('GuardianWeeklyDomestic', 'AnnualPlus'),
		),
		guardianWeeklyTermsLink,
	],
	['GuardianWeeklyDomestic', 'ThreeMonthGift', printGift, printGift, undefined],
	['GuardianWeeklyDomestic', 'OneYearGift', printGift, printGift, undefined],
	[
		'GuardianWeeklyRestOfWorld',
		'MonthlyPlus',
		printDelivery,
		promotionPrintDelivery(
			getTestDiscountPrice('GuardianWeeklyRestOfWorld', 'MonthlyPlus'),
		),
		guardianWeeklyTermsLink,
	],
	[
		'GuardianWeeklyRestOfWorld',
		'QuarterlyPlus',
		printDelivery,
		promotionPrintDelivery(
			getTestDiscountPrice('GuardianWeeklyRestOfWorld', 'QuarterlyPlus'),
		),
		guardianWeeklyTermsLink,
	],
	[
		'GuardianWeeklyRestOfWorld',
		'AnnualPlus',
		printDelivery,
		promotionPrintDelivery(
			getTestDiscountPrice('GuardianWeeklyRestOfWorld', 'AnnualPlus'),
		),
		guardianWeeklyTermsLink,
	],
	[
		'GuardianWeeklyRestOfWorld',
		'ThreeMonthGift',
		printGift,
		printGift,
		undefined,
	],
	['GuardianWeeklyRestOfWorld', 'OneYearGift', printGift, printGift, undefined],
	[
		'HomeDelivery',
		'EverydayPlus',
		printDelivery,
		promotionPrintDelivery(
			getTestDiscountPrice('HomeDelivery', 'EverydayPlus'),
		),
		paperTermsLink,
	],
	[
		'HomeDelivery',
		'SixdayPlus',
		printDelivery,
		promotionPrintDelivery(getTestDiscountPrice('HomeDelivery', 'SixdayPlus')),
		paperTermsLink,
	],
	[
		'HomeDelivery',
		'WeekendPlus',
		printDelivery,
		promotionPrintDelivery(getTestDiscountPrice('HomeDelivery', 'WeekendPlus')),
		paperTermsLink,
	],
	[
		'HomeDelivery',
		'SaturdayPlus',
		printDelivery,
		promotionPrintDelivery(
			getTestDiscountPrice('HomeDelivery', 'SaturdayPlus'),
		),
		paperTermsLink,
	],
	['HomeDelivery', 'Sunday', printDelivery, printDelivery, observerLinks.TERMS],
	[
		'NationalDelivery',
		'EverydayPlus',
		printDelivery,
		promotionPrintDelivery(
			getTestDiscountPrice('NationalDelivery', 'EverydayPlus'),
		),
		paperTermsLink,
	],
	[
		'NationalDelivery',
		'SixdayPlus',
		printDelivery,
		promotionPrintDelivery(
			getTestDiscountPrice('NationalDelivery', 'SixdayPlus'),
		),
		paperTermsLink,
	],
	[
		'NationalDelivery',
		'WeekendPlus',
		printDelivery,
		promotionPrintDelivery(
			getTestDiscountPrice('NationalDelivery', 'WeekendPlus'),
		),
		paperTermsLink,
	],
	[
		'NationalDelivery',
		'SaturdayPlus',
		printDelivery,
		promotionPrintDelivery(
			getTestDiscountPrice('NationalDelivery', 'SaturdayPlus'),
		),
		paperTermsLink,
	],
	[
		'NationalDelivery',
		'Sunday',
		printDelivery,
		printDelivery,
		observerLinks.TERMS,
	],
	[
		'SubscriptionCard',
		'EverydayPlus',
		printSubscription,
		promotionPrintSubscription(
			getTestDiscountPrice('SubscriptionCard', 'EverydayPlus'),
		),
		paperTermsLink,
	],
	[
		'SubscriptionCard',
		'SixdayPlus',
		printSubscription,
		promotionPrintSubscription(
			getTestDiscountPrice('SubscriptionCard', 'SixdayPlus'),
		),
		paperTermsLink,
	],
	[
		'SubscriptionCard',
		'WeekendPlus',
		printSubscription,
		promotionPrintSubscription(
			getTestDiscountPrice('SubscriptionCard', 'WeekendPlus'),
		),
		paperTermsLink,
	],
	[
		'SubscriptionCard',
		'SaturdayPlus',
		printSubscription,
		promotionPrintSubscription(
			getTestDiscountPrice('SubscriptionCard', 'SaturdayPlus'),
		),
		paperTermsLink,
	],
	[
		'SubscriptionCard',
		'Sunday',
		printSubscription,
		printSubscription,
		observerLinks.TERMS,
	],
];

const expectPolicy = (
	policy: JSX.Element | undefined,
	copy: string | undefined,
	termsLink: string | undefined,
) => {
	if (copy === undefined) {
		expect(policy).toBeUndefined();
		return;
	}

	const { container } = render(policy);
	expect(container.textContent).toMatchSnapshot();
	expect(container.textContent).toBe(copy);

	if (termsLink !== undefined) {
		expect(
			screen.queryByRole('link', { name: /^(here|terms|Terms & Conditions)$/ }),
		).toHaveAttribute('href', termsLink);
	}

	if (copy !== printGift) {
		expect(
			screen.getByRole('link', { name: /^(your account|Manage My Account)$/ }),
		).toHaveAttribute('href', manageAccountLink);
	}
};

describe('getCancellationPolicy', () => {
	it.each(policyCases)(
		'cancellation policy for product: %s ratePlan: %s',
		(product, ratePlan, copy, _promotionalCopy, termsLink) => {
			const { fullPrice } = getTestPricesAndPromotion(product, ratePlan);
			const result = getCancellationPolicy(product, ratePlan, fullPrice);
			expectPolicy(result, copy, termsLink);
		},
	);

	it.each(policyCases)(
		'promotional cancellation policy for product: %s ratePlan: %s',
		(product, ratePlan, _copy, promotionalCopy, termsLink) => {
			const { fullPrice, promotion } = getTestPricesAndPromotion(
				product,
				ratePlan,
			);
			const result = getCancellationPolicy(
				product,
				ratePlan,
				fullPrice,
				promotion,
			);
			expectPolicy(result, promotionalCopy, termsLink);
		},
	);

	it.each([
		[
			'SupporterPlus',
			'Monthly',
			digitalMonthly,
			promotionDigitalMonthly(
				getTestDiscountPrice('SupporterPlus', 'Monthly') + 5,
			),
			supporterPlusTermsLink,
		],
	] as const)(
		'adds contribution to discounted SupporterPlus %s renewal terms after discounting',
		(product, ratePlan, _copy, promotionalCopy, termsLink) => {
			const contribution = 5;
			const { fullPrice, promotion } = getTestPricesAndPromotion(
				product,
				ratePlan,
			);
			const result = getCancellationPolicy(
				product,
				ratePlan,
				fullPrice,
				promotion,
				contribution,
			);
			expectPolicy(result, promotionalCopy, termsLink);
		},
	);
});
