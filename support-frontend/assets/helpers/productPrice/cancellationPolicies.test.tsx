import { render } from '@testing-library/react';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { getCancellationPolicy } from './cancellationPolicies';
import { getTestPricesAndPromotion } from './preContractInformationTestData';

type PolicyCase = readonly [
	product: ActiveProductKey,
	ratePlan: ActiveRatePlanKey,
];

const policyCases: PolicyCase[] = [
	['Contribution', 'Monthly'],
	['Contribution', 'Annual'],
	['OneTimeContribution', 'OneTime'],
	['GuardianAdLite', 'Monthly'],
	['GuardianAdLite', 'Annual'],
	['SupporterPlus', 'Monthly'],
	['SupporterPlus', 'Annual'],
	['SupporterPlus', 'OneYearStudent'],
	['DigitalSubscription', 'Monthly'],
	['DigitalSubscription', 'Annual'],
	['DigitalSubscription', 'ThreeMonthGift'],
	['DigitalSubscription', 'OneYearGift'],
	['GuardianWeeklyDomestic', 'MonthlyPlus'],
	['GuardianWeeklyDomestic', 'QuarterlyPlus'],
	['GuardianWeeklyDomestic', 'AnnualPlus'],
	['GuardianWeeklyDomestic', 'ThreeMonthGift'],
	['GuardianWeeklyDomestic', 'OneYearGift'],
	['GuardianWeeklyRestOfWorld', 'MonthlyPlus'],
	['GuardianWeeklyRestOfWorld', 'QuarterlyPlus'],
	['GuardianWeeklyRestOfWorld', 'AnnualPlus'],
	['GuardianWeeklyRestOfWorld', 'ThreeMonthGift'],
	['GuardianWeeklyRestOfWorld', 'OneYearGift'],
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
];

const expectPolicy = (policy: JSX.Element | undefined) => {
	const { container } = render(policy);
	expect(container.textContent).toMatchSnapshot();
};

describe('getCancellationPolicy', () => {
	it.each(policyCases)(
		'cancellation policy for product: %s ratePlan: %s',
		(product, ratePlan) => {
			const result = getCancellationPolicy(product, ratePlan);
			expectPolicy(result);
		},
	);

	it.each(policyCases)(
		'promotional cancellation policy for product: %s ratePlan: %s',
		(product, ratePlan) => {
			const { promotion } = getTestPricesAndPromotion(product, ratePlan);
			const result = getCancellationPolicy(product, ratePlan, promotion);
			expectPolicy(result);
		},
	);
});
