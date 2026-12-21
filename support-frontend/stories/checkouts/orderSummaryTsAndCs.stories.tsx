import type { OrderSummaryTsAndCsProps } from 'components/orderSummary/orderSummaryTsAndCs';
import { OrderSummaryTsAndCs } from 'components/orderSummary/orderSummaryTsAndCs';
import { FeatureSwitchesProvider } from 'contexts/FeatureSwitchesContext';
import { parseProductAndRatePlanKeyOnly } from 'helpers/parseProductAndRatePlanKey';

export default {
	title: 'Checkouts/Ts&Cs Order Summary',
	component: OrderSummaryTsAndCs,
	argTypes: {},
	decorators: [],
};

function Template(args: OrderSummaryTsAndCsProps) {
	return (
		<FeatureSwitchesProvider>
			<OrderSummaryTsAndCs {...args} />
		</FeatureSwitchesProvider>
	);
}

Template.args = {} as Omit<OrderSummaryTsAndCsProps, ''>;

export const GuardianAdLite = Template.bind({});
GuardianAdLite.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'GuardianAdLite',
		'Monthly',
	),
	countryGroupId: 'GBPCountries',
};

export const Contribution = Template.bind({});
Contribution.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly('Contribution', 'Annual'),
	countryGroupId: 'AUDCountries',
};

export const SupporterPlus = Template.bind({});
SupporterPlus.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'SupporterPlus',
		'Monthly',
	),
	countryGroupId: 'GBPCountries',
	thresholdAmount: 12,
};

export const WeeklyDigital = Template.bind({});
WeeklyDigital.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'GuardianWeeklyRestOfWorld',
		'QuarterlyPlus',
	),
	countryGroupId: 'UnitedStates',
	thresholdAmount: 45,
	promotion: {
		name: '20% off for 9 months',
		description: 'Guardian Weekly United States Quarterly',
		promoCode: 'GUARDIAN_WEEKLY_DIGITAL_USA_QUARTERLY',
		campaignCode: 'TEST_CAMPAIGN',
		appliesTo: {
			productRatePlanIds: [],
			countries: ['US'],
			catalogRatePlans: [],
		},
		startTimestamp: '2025-01-01T00:00:00.000Z',
		endTimestamp: '2026-01-01T00:00:00.000Z',
		discount: { amount: 20, durationMonths: 9 },
		isIntroductoryPricing: false,
	},
};

export const SubscriptionCardWeekend = Template.bind({});
SubscriptionCardWeekend.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'SubscriptionCard',
		'WeekendPlus',
	),
	ratePlanDescription: 'Weekend',
	countryGroupId: 'GBPCountries',
};

export const HomeDeliverySixday = Template.bind({});
HomeDeliverySixday.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'HomeDelivery',
		'SixdayPlus',
	),
	ratePlanDescription: 'Six day',
	countryGroupId: 'GBPCountries',
};
