import { FeatureSwitchesProvider } from 'contexts/FeatureSwitchesContext';
import { parseProductAndRatePlanKeyOnly } from 'helpers/parseProductAndRatePlanKey';
import type { PaymentTsAndCsProps } from 'pages/supporter-plus-landing/components/paymentTsAndCs';
import { PaymentTsAndCs } from 'pages/supporter-plus-landing/components/paymentTsAndCs';

export default {
	title: 'Checkouts/Ts&Cs Payment',
	component: PaymentTsAndCs,
	argTypes: {},
	decorators: [],
};

const oneYearStudentDiscount = {
	amount: 9,
	periodNoun: 'year',
	discountPriceWithCurrency: '£9',
	fullPriceWithCurrency: '£120',
};
const auStudentDiscount = {
	amount: 0,
	periodNoun: 'month',
	discountPriceWithCurrency: '$0',
	fullPriceWithCurrency: '$20',
	promoCode: 'UTS_STUDENT',
	promoDuration: 'two years',
	discountSummary: '$0/month for two years, then $20/month',
};

function Template(args: PaymentTsAndCsProps) {
	return (
		<FeatureSwitchesProvider>
			<PaymentTsAndCs {...args} />
		</FeatureSwitchesProvider>
	);
}

Template.args = {} as Omit<PaymentTsAndCsProps, ''>;

export const GuardianAdLite = Template.bind({});
GuardianAdLite.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'GuardianAdLite',
		'Monthly',
	),
	countryGroupId: 'GBPCountries',
};

export const DigitalSubscription = Template.bind({});
DigitalSubscription.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'DigitalSubscription',
		'Monthly',
	),
	countryGroupId: 'GBPCountries',
};

export const DigitalSubscriptionUS = Template.bind({});
DigitalSubscriptionUS.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'DigitalSubscription',
		'Monthly',
	),
	countryGroupId: 'UnitedStates',
	thresholdAmount: 28,
};

export const ContributionAU = Template.bind({});
ContributionAU.args = {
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

export const SupporterPlusUS = Template.bind({});
SupporterPlusUS.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'SupporterPlus',
		'Monthly',
	),
	countryGroupId: 'UnitedStates',
	thresholdAmount: 15,
};

export const SupporterPlusOneYearStudent = Template.bind({});
SupporterPlusOneYearStudent.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'SupporterPlus',
		'OneYearStudent',
	),
	countryGroupId: 'GBPCountries',
	thresholdAmount: 120,
	studentDiscount: oneYearStudentDiscount,
};

export const SupporterPlusAUStudent = Template.bind({});
SupporterPlusAUStudent.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'SupporterPlus',
		'Monthly',
	),
	countryGroupId: 'AUDCountries',
	thresholdAmount: 120,
	studentDiscount: auStudentDiscount,
};

export const HomeDelivery = Template.bind({});
HomeDelivery.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'HomeDelivery',
		'EverydayPlus',
	),
	countryGroupId: 'GBPCountries',
};

export const NationalDelivery = Template.bind({});
NationalDelivery.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'NationalDelivery',
		'EverydayPlus',
	),
	countryGroupId: 'GBPCountries',
};

export const SubscriptionCard = Template.bind({});
SubscriptionCard.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'SubscriptionCard',
		'EverydayPlus',
	),
	countryGroupId: 'GBPCountries',
};

export const WeeklyDigitalDomestic = Template.bind({});
WeeklyDigitalDomestic.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'GuardianWeeklyDomestic',
		'MonthlyPlus',
	),
	countryGroupId: 'GBPCountries',
};

export const WeeklyDigitalRestOfWorldInclPromo = Template.bind({});
WeeklyDigitalRestOfWorldInclPromo.args = {
	productAndRatePlan: parseProductAndRatePlanKeyOnly(
		'GuardianWeeklyRestOfWorld',
		'AnnualPlus',
	),
	countryGroupId: 'UnitedStates',
	promotion: {
		name: '25% off for 12 months',
		description: 'Guardian Weekly Digital United States Annual',
		promoCode: 'ANNUAL25',
		campaignCode: 'TEST_CAMPAIGN',
		appliesTo: {
			productRatePlanIds: [],
			countries: ['US'],
			catalogRatePlans: [],
		},
		startTimestamp: '2025-01-01T00:00:00.000Z',
		endTimestamp: '2026-01-01T00:00:00.000Z',
		discount: { amount: 25, durationMonths: 12 },
		isIntroductoryPricing: false,
	},
};
