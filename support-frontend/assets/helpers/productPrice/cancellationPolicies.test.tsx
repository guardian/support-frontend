import { render } from '@testing-library/react';
import type { ActiveProductAndRatePlanKey } from 'helpers/productCatalog';
import { getCancellationPolicy } from './cancellationPolicies';
import { getTestPricesAndPromotion } from './preContractInformationTestData';

const policyCases: ActiveProductAndRatePlanKey[] = [
	{ productKey: 'Contribution', ratePlanKey: 'Monthly' },
	{ productKey: 'Contribution', ratePlanKey: 'Annual' },
	{ productKey: 'OneTimeContribution', ratePlanKey: 'OneTime' },
	{ productKey: 'GuardianAdLite', ratePlanKey: 'Monthly' },
	{ productKey: 'SupporterPlus', ratePlanKey: 'Monthly' },
	{ productKey: 'SupporterPlus', ratePlanKey: 'Annual' },
	{ productKey: 'SupporterPlus', ratePlanKey: 'OneYearStudent' },
	{ productKey: 'DigitalSubscription', ratePlanKey: 'Monthly' },
	{ productKey: 'DigitalSubscription', ratePlanKey: 'Annual' },
	{ productKey: 'DigitalSubscription', ratePlanKey: 'ThreeMonthGift' },
	{ productKey: 'DigitalSubscription', ratePlanKey: 'OneYearGift' },
	{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'MonthlyPlus' },
	{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'QuarterlyPlus' },
	{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'AnnualPlus' },
	{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'ThreeMonthGift' },
	{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'OneYearGift' },
	{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'MonthlyPlus' },
	{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'QuarterlyPlus' },
	{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'AnnualPlus' },
	{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'ThreeMonthGift' },
	{ productKey: 'GuardianWeeklyRestOfWorld', ratePlanKey: 'OneYearGift' },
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
];

const expectPolicy = (policy: JSX.Element | undefined) => {
	const { container } = render(policy);
	expect(container.textContent).toMatchSnapshot();
};

describe('getCancellationPolicy', () => {
	it.each(policyCases)(
		'cancellation policy for product: $productKey ratePlan: $ratePlanKey',
		(productAndRatePlan) => {
			const result = getCancellationPolicy(productAndRatePlan);
			expectPolicy(result);
		},
	);

	it.each(policyCases)(
		'promotional cancellation policy for product: $productKey ratePlan: $ratePlanKey',
		(productAndRatePlan) => {
			const { promotion } = getTestPricesAndPromotion(
				productAndRatePlan.productKey,
				productAndRatePlan.ratePlanKey,
			);
			const result = getCancellationPolicy(productAndRatePlan, promotion);
			expectPolicy(result);
		},
	);
});
