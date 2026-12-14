import { getTestPricesAndPromotion } from 'helpers/productPrice/preContractInformationTestData';
import type { PreContractInformationProps } from 'pages/supporter-plus-landing/components/preContractInformation';
import { PreContractInformation } from 'pages/supporter-plus-landing/components/preContractInformation';
import { withCenterAlignment } from '../../.storybook/decorators/withCenterAlignment';
import { withSourceReset } from '../../.storybook/decorators/withSourceReset';

export default {
	title: 'Checkouts/Pre Contract Information',
	component: PreContractInformation,
	decorators: [withCenterAlignment, withSourceReset],
};

function Template(args: PreContractInformationProps) {
	return <PreContractInformation {...args} />;
}

Template.args = {} as Omit<PreContractInformationProps, ''>;

const guardianAdLiteMonthly = getTestPricesAndPromotion(
	'GuardianAdLite',
	'Monthly',
);
export const GuardianAdLiteMonthly = Template.bind({});
GuardianAdLiteMonthly.args = {
	productAndRatePlan: { productKey: 'GuardianAdLite', ratePlanKey: 'Monthly' },
	amount: guardianAdLiteMonthly.fullPrice,
};
export const GuardianAdLiteMonthlyWithPromotion = Template.bind({});
GuardianAdLiteMonthlyWithPromotion.args = {
	productAndRatePlan: { productKey: 'GuardianAdLite', ratePlanKey: 'Monthly' },
	amount: guardianAdLiteMonthly.fullPrice,
	promotion: guardianAdLiteMonthly.promotion,
};

const contributionMonthly = getTestPricesAndPromotion(
	'Contribution',
	'Monthly',
);
const contributionAnnual = getTestPricesAndPromotion('Contribution', 'Annual');
export const ContributionMonthly = Template.bind({});
ContributionMonthly.args = {
	productAndRatePlan: { productKey: 'Contribution', ratePlanKey: 'Monthly' },
	amount: contributionMonthly.fullPrice,
};
export const ContributionAnnual = Template.bind({});
ContributionAnnual.args = {
	productAndRatePlan: { productKey: 'Contribution', ratePlanKey: 'Annual' },
	amount: contributionAnnual.fullPrice,
};

const supporterPlusMonthly = getTestPricesAndPromotion(
	'SupporterPlus',
	'Monthly',
);
const supporterPlusOneYearStudent = getTestPricesAndPromotion(
	'SupporterPlus',
	'OneYearStudent',
);
export const SupporterPlusMonthly = Template.bind({});
SupporterPlusMonthly.args = {
	productAndRatePlan: { productKey: 'SupporterPlus', ratePlanKey: 'Monthly' },
	amount: supporterPlusMonthly.fullPrice,
};
export const SupporterPlusMonthlyWithPromotion = Template.bind({});
SupporterPlusMonthlyWithPromotion.args = {
	productAndRatePlan: { productKey: 'SupporterPlus', ratePlanKey: 'Monthly' },
	amount: supporterPlusMonthly.fullPrice,
	promotion: supporterPlusMonthly.promotion,
};
export const SupporterPlusMonthlyWithContribution = Template.bind({});
SupporterPlusMonthlyWithContribution.args = {
	productAndRatePlan: { productKey: 'SupporterPlus', ratePlanKey: 'Monthly' },
	amount: supporterPlusMonthly.fullPrice,
	contribution: 5,
};
const supporterPlusAnnual = getTestPricesAndPromotion(
	'SupporterPlus',
	'Annual',
);
export const SupporterPlusAnnual = Template.bind({});
SupporterPlusAnnual.args = {
	productAndRatePlan: { productKey: 'SupporterPlus', ratePlanKey: 'Annual' },
	amount: supporterPlusAnnual.fullPrice,
};
export const SupporterPlusAnnualWithPromotion = Template.bind({});
SupporterPlusAnnualWithPromotion.args = {
	productAndRatePlan: { productKey: 'SupporterPlus', ratePlanKey: 'Annual' },
	amount: supporterPlusAnnual.fullPrice,
	promotion: supporterPlusAnnual.promotion,
};
export const SupporterPlusOneYearStudent = Template.bind({});
SupporterPlusOneYearStudent.args = {
	productAndRatePlan: {
		productKey: 'SupporterPlus',
		ratePlanKey: 'OneYearStudent',
	},
	amount: supporterPlusOneYearStudent.fullPrice,
};

const digitalSubscriptionMonthly = getTestPricesAndPromotion(
	'DigitalSubscription',
	'Monthly',
);
export const DigitalSubscriptionMonthly = Template.bind({});
DigitalSubscriptionMonthly.args = {
	productAndRatePlan: {
		productKey: 'DigitalSubscription',
		ratePlanKey: 'Monthly',
	},
	amount: digitalSubscriptionMonthly.fullPrice,
};
export const DigitalSubscriptionMonthlyWithPromotion = Template.bind({});
DigitalSubscriptionMonthlyWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'DigitalSubscription',
		ratePlanKey: 'Monthly',
	},
	amount: digitalSubscriptionMonthly.fullPrice,
	promotion: digitalSubscriptionMonthly.promotion,
};
const digitalSubscriptionAnnual = getTestPricesAndPromotion(
	'DigitalSubscription',
	'Annual',
);
export const DigitalSubscriptionAnnual = Template.bind({});
DigitalSubscriptionAnnual.args = {
	productAndRatePlan: {
		productKey: 'DigitalSubscription',
		ratePlanKey: 'Annual',
	},
	amount: digitalSubscriptionAnnual.fullPrice,
};
export const DigitalSubscriptionAnnualWithPromotion = Template.bind({});
DigitalSubscriptionAnnualWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'DigitalSubscription',
		ratePlanKey: 'Annual',
	},
	amount: digitalSubscriptionAnnual.fullPrice,
	promotion: digitalSubscriptionAnnual.promotion,
};

const guardianWeeklyDomesticMonthly = getTestPricesAndPromotion(
	'GuardianWeeklyDomestic',
	'MonthlyPlus',
);
const guardianWeeklyDomesticQuarterly = getTestPricesAndPromotion(
	'GuardianWeeklyDomestic',
	'QuarterlyPlus',
);
const guardianWeeklyDomesticAnnual = getTestPricesAndPromotion(
	'GuardianWeeklyDomestic',
	'AnnualPlus',
);
const guardianWeeklyDomesticThreeMonthGift = getTestPricesAndPromotion(
	'GuardianWeeklyDomestic',
	'ThreeMonthGift',
);
const guardianWeeklyDomesticOneYearGift = getTestPricesAndPromotion(
	'GuardianWeeklyDomestic',
	'OneYearGift',
);
export const GuardianWeeklyDomesticMonthly = Template.bind({});
GuardianWeeklyDomesticMonthly.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyDomestic',
		ratePlanKey: 'MonthlyPlus',
	},
	amount: guardianWeeklyDomesticMonthly.fullPrice,
};
export const GuardianWeeklyDomesticMonthlyWithPromotion = Template.bind({});
GuardianWeeklyDomesticMonthlyWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyDomestic',
		ratePlanKey: 'MonthlyPlus',
	},
	amount: guardianWeeklyDomesticMonthly.fullPrice,
	promotion: guardianWeeklyDomesticMonthly.promotion,
};
export const GuardianWeeklyDomesticQuarterly = Template.bind({});
GuardianWeeklyDomesticQuarterly.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyDomestic',
		ratePlanKey: 'QuarterlyPlus',
	},
	amount: guardianWeeklyDomesticQuarterly.fullPrice,
};
export const GuardianWeeklyDomesticQuarterlyWithPromotion = Template.bind({});
GuardianWeeklyDomesticQuarterlyWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyDomestic',
		ratePlanKey: 'QuarterlyPlus',
	},
	amount: guardianWeeklyDomesticQuarterly.fullPrice,
	promotion: guardianWeeklyDomesticQuarterly.promotion,
};
export const GuardianWeeklyDomesticAnnual = Template.bind({});
GuardianWeeklyDomesticAnnual.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyDomestic',
		ratePlanKey: 'AnnualPlus',
	},
	amount: guardianWeeklyDomesticAnnual.fullPrice,
};
export const GuardianWeeklyDomesticAnnualWithPromotion = Template.bind({});
GuardianWeeklyDomesticAnnualWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyDomestic',
		ratePlanKey: 'AnnualPlus',
	},
	amount: guardianWeeklyDomesticAnnual.fullPrice,
	promotion: guardianWeeklyDomesticAnnual.promotion,
};
export const GuardianWeeklyDomesticThreeMonthGift = Template.bind({});
GuardianWeeklyDomesticThreeMonthGift.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyDomestic',
		ratePlanKey: 'ThreeMonthGift',
	},
	amount: guardianWeeklyDomesticThreeMonthGift.fullPrice,
};
export const GuardianWeeklyDomesticOneYearGift = Template.bind({});
GuardianWeeklyDomesticOneYearGift.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyDomestic',
		ratePlanKey: 'OneYearGift',
	},
	amount: guardianWeeklyDomesticOneYearGift.fullPrice,
};
export const GuardianWeeklyDomesticThreeMonthGiftWithPromotion = Template.bind(
	{},
);
GuardianWeeklyDomesticThreeMonthGiftWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyDomestic',
		ratePlanKey: 'ThreeMonthGift',
	},
	amount: guardianWeeklyDomesticThreeMonthGift.fullPrice,
	promotion: guardianWeeklyDomesticThreeMonthGift.promotion,
};
export const GuardianWeeklyDomesticOneYearGiftWithPromotion = Template.bind({});
GuardianWeeklyDomesticOneYearGiftWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyDomestic',
		ratePlanKey: 'OneYearGift',
	},
	amount: guardianWeeklyDomesticOneYearGift.fullPrice,
	promotion: guardianWeeklyDomesticOneYearGift.promotion,
};

const guardianRestOfWorldMonthly = getTestPricesAndPromotion(
	'GuardianWeeklyRestOfWorld',
	'MonthlyPlus',
);
const guardianWeeklyRestOfWorldQuarterly = getTestPricesAndPromotion(
	'GuardianWeeklyRestOfWorld',
	'QuarterlyPlus',
);
const guardianWeeklyRestOfWorldAnnual = getTestPricesAndPromotion(
	'GuardianWeeklyRestOfWorld',
	'AnnualPlus',
);
const guardianWeeklyRestOfWorldThreeMonthGift = getTestPricesAndPromotion(
	'GuardianWeeklyRestOfWorld',
	'ThreeMonthGift',
);
const guardianWeeklyRestOfWorldOneYearGift = getTestPricesAndPromotion(
	'GuardianWeeklyRestOfWorld',
	'OneYearGift',
);
export const GuardianWeeklyRestOfWorldMonthly = Template.bind({});
GuardianWeeklyRestOfWorldMonthly.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyRestOfWorld',
		ratePlanKey: 'MonthlyPlus',
	},
	amount: guardianRestOfWorldMonthly.fullPrice,
};
export const GuardianWeeklyRestOfWorldMonthlyWithPromotion = Template.bind({});
GuardianWeeklyRestOfWorldMonthlyWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyRestOfWorld',
		ratePlanKey: 'MonthlyPlus',
	},
	amount: guardianRestOfWorldMonthly.fullPrice,
	promotion: guardianRestOfWorldMonthly.promotion,
};
export const GuardianWeeklyRestOfWorldQuarterly = Template.bind({});
GuardianWeeklyRestOfWorldQuarterly.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyRestOfWorld',
		ratePlanKey: 'QuarterlyPlus',
	},
	amount: guardianWeeklyRestOfWorldQuarterly.fullPrice,
};
export const GuardianWeeklyRestOfWorldQuarterlyWithPromotion = Template.bind(
	{},
);
GuardianWeeklyRestOfWorldQuarterlyWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyRestOfWorld',
		ratePlanKey: 'QuarterlyPlus',
	},
	amount: guardianWeeklyRestOfWorldQuarterly.fullPrice,
	promotion: guardianWeeklyRestOfWorldQuarterly.promotion,
};
export const GuardianWeeklyRestOfWorldAnnual = Template.bind({});
GuardianWeeklyRestOfWorldAnnual.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyRestOfWorld',
		ratePlanKey: 'AnnualPlus',
	},
	amount: guardianWeeklyRestOfWorldAnnual.fullPrice,
};
export const GuardianWeeklyRestOfWorldAnnualWithPromotion = Template.bind({});
GuardianWeeklyRestOfWorldAnnualWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyRestOfWorld',
		ratePlanKey: 'AnnualPlus',
	},
	amount: guardianWeeklyRestOfWorldAnnual.fullPrice,
	promotion: guardianWeeklyRestOfWorldAnnual.promotion,
};
export const GuardianWeeklyRestOfWorldThreeMonthGift = Template.bind({});
GuardianWeeklyRestOfWorldThreeMonthGift.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyRestOfWorld',
		ratePlanKey: 'ThreeMonthGift',
	},
	amount: guardianWeeklyRestOfWorldThreeMonthGift.fullPrice,
};
export const GuardianWeeklyRestOfWorldOneYearGift = Template.bind({});
GuardianWeeklyRestOfWorldOneYearGift.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyRestOfWorld',
		ratePlanKey: 'OneYearGift',
	},
	amount: guardianWeeklyRestOfWorldOneYearGift.fullPrice,
};
export const GuardianWeeklyRestOfWorldThreeMonthGiftWithPromotion =
	Template.bind({});
GuardianWeeklyRestOfWorldThreeMonthGiftWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyRestOfWorld',
		ratePlanKey: 'ThreeMonthGift',
	},
	amount: guardianWeeklyRestOfWorldThreeMonthGift.fullPrice,
	promotion: guardianWeeklyRestOfWorldThreeMonthGift.promotion,
};
export const GuardianWeeklyRestOfWorldOneYearGiftWithPromotion = Template.bind(
	{},
);
GuardianWeeklyRestOfWorldOneYearGiftWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'GuardianWeeklyRestOfWorld',
		ratePlanKey: 'OneYearGift',
	},
	amount: guardianWeeklyRestOfWorldOneYearGift.fullPrice,
	promotion: guardianWeeklyRestOfWorldOneYearGift.promotion,
};

const homeDeliveryEverydayPlus = getTestPricesAndPromotion(
	'HomeDelivery',
	'EverydayPlus',
);
const homeDeliverySixdayPlus = getTestPricesAndPromotion(
	'HomeDelivery',
	'SixdayPlus',
);
const homeDeliveryWeekendPlus = getTestPricesAndPromotion(
	'HomeDelivery',
	'WeekendPlus',
);
const homeDeliverySaturdayPlus = getTestPricesAndPromotion(
	'HomeDelivery',
	'SaturdayPlus',
);
const homeDeliverySunday = getTestPricesAndPromotion('HomeDelivery', 'Sunday');
export const HomeDeliveryEverydayPlus = Template.bind({});
HomeDeliveryEverydayPlus.args = {
	productAndRatePlan: {
		productKey: 'HomeDelivery',
		ratePlanKey: 'EverydayPlus',
	},
	amount: homeDeliveryEverydayPlus.fullPrice,
};
export const HomeDeliveryEverydayPlusWithPromotion = Template.bind({});
HomeDeliveryEverydayPlusWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'HomeDelivery',
		ratePlanKey: 'EverydayPlus',
	},
	amount: homeDeliveryEverydayPlus.fullPrice,
	promotion: homeDeliveryEverydayPlus.promotion,
};
export const HomeDeliverySixdayPlus = Template.bind({});
HomeDeliverySixdayPlus.args = {
	productAndRatePlan: { productKey: 'HomeDelivery', ratePlanKey: 'SixdayPlus' },
	amount: homeDeliverySixdayPlus.fullPrice,
};
export const HomeDeliverySixdayPlusWithPromotion = Template.bind({});
HomeDeliverySixdayPlusWithPromotion.args = {
	productAndRatePlan: { productKey: 'HomeDelivery', ratePlanKey: 'SixdayPlus' },
	amount: homeDeliverySixdayPlus.fullPrice,
	promotion: homeDeliverySixdayPlus.promotion,
};
export const HomeDeliveryWeekendPlus = Template.bind({});
HomeDeliveryWeekendPlus.args = {
	productAndRatePlan: {
		productKey: 'HomeDelivery',
		ratePlanKey: 'WeekendPlus',
	},
	amount: homeDeliveryWeekendPlus.fullPrice,
};
export const HomeDeliveryWeekendPlusWithPromotion = Template.bind({});
HomeDeliveryWeekendPlusWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'HomeDelivery',
		ratePlanKey: 'WeekendPlus',
	},
	amount: homeDeliveryWeekendPlus.fullPrice,
	promotion: homeDeliveryWeekendPlus.promotion,
};
export const HomeDeliverySaturdayPlus = Template.bind({});
HomeDeliverySaturdayPlus.args = {
	productAndRatePlan: {
		productKey: 'HomeDelivery',
		ratePlanKey: 'SaturdayPlus',
	},
	amount: homeDeliverySaturdayPlus.fullPrice,
};
export const HomeDeliverySaturdayPlusWithPromotion = Template.bind({});
HomeDeliverySaturdayPlusWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'HomeDelivery',
		ratePlanKey: 'SaturdayPlus',
	},
	amount: homeDeliverySaturdayPlus.fullPrice,
	promotion: homeDeliverySaturdayPlus.promotion,
};
export const HomeDeliverySunday = Template.bind({});
HomeDeliverySunday.args = {
	productAndRatePlan: { productKey: 'HomeDelivery', ratePlanKey: 'Sunday' },
	amount: homeDeliverySunday.fullPrice,
};
export const HomeDeliverySundayWithPromotion = Template.bind({});
HomeDeliverySundayWithPromotion.args = {
	productAndRatePlan: { productKey: 'HomeDelivery', ratePlanKey: 'Sunday' },
	amount: homeDeliverySunday.fullPrice,
	promotion: homeDeliverySunday.promotion,
};

const nationalDeliveryEverydayPlus = getTestPricesAndPromotion(
	'NationalDelivery',
	'EverydayPlus',
);
const nationalDeliverySixdayPlus = getTestPricesAndPromotion(
	'NationalDelivery',
	'SixdayPlus',
);
const nationalDeliveryWeekendPlus = getTestPricesAndPromotion(
	'NationalDelivery',
	'WeekendPlus',
);
export const NationalDeliveryEverydayPlus = Template.bind({});
NationalDeliveryEverydayPlus.args = {
	productAndRatePlan: {
		productKey: 'NationalDelivery',
		ratePlanKey: 'EverydayPlus',
	},
	amount: nationalDeliveryEverydayPlus.fullPrice,
};
export const NationalDeliveryEverydayPlusWithPromotion = Template.bind({});
NationalDeliveryEverydayPlusWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'NationalDelivery',
		ratePlanKey: 'EverydayPlus',
	},
	amount: nationalDeliveryEverydayPlus.fullPrice,
	promotion: nationalDeliveryEverydayPlus.promotion,
};
export const NationalDeliverySixdayPlus = Template.bind({});
NationalDeliverySixdayPlus.args = {
	productAndRatePlan: {
		productKey: 'NationalDelivery',
		ratePlanKey: 'SixdayPlus',
	},
	amount: nationalDeliverySixdayPlus.fullPrice,
};
export const NationalDeliverySixdayPlusWithPromotion = Template.bind({});
NationalDeliverySixdayPlusWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'NationalDelivery',
		ratePlanKey: 'SixdayPlus',
	},
	amount: nationalDeliverySixdayPlus.fullPrice,
	promotion: nationalDeliverySixdayPlus.promotion,
};
export const NationalDeliveryWeekendPlus = Template.bind({});
NationalDeliveryWeekendPlus.args = {
	productAndRatePlan: {
		productKey: 'NationalDelivery',
		ratePlanKey: 'WeekendPlus',
	},
	amount: nationalDeliveryWeekendPlus.fullPrice,
};
export const NationalDeliveryWeekendPlusWithPromotion = Template.bind({});
NationalDeliveryWeekendPlusWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'NationalDelivery',
		ratePlanKey: 'WeekendPlus',
	},
	amount: nationalDeliveryWeekendPlus.fullPrice,
	promotion: nationalDeliveryWeekendPlus.promotion,
};

const subscriptionCardEverydayPlus = getTestPricesAndPromotion(
	'SubscriptionCard',
	'EverydayPlus',
);
const subscriptionCardSixdayPlus = getTestPricesAndPromotion(
	'SubscriptionCard',
	'SixdayPlus',
);
const subscriptionCardWeekendPlus = getTestPricesAndPromotion(
	'SubscriptionCard',
	'WeekendPlus',
);
const subscriptionCardSaturdayPlus = getTestPricesAndPromotion(
	'SubscriptionCard',
	'SaturdayPlus',
);
const subscriptionCardSunday = getTestPricesAndPromotion(
	'SubscriptionCard',
	'Sunday',
);
export const SubscriptionCardEverydayPlus = Template.bind({});
SubscriptionCardEverydayPlus.args = {
	productAndRatePlan: {
		productKey: 'SubscriptionCard',
		ratePlanKey: 'EverydayPlus',
	},
	amount: subscriptionCardEverydayPlus.fullPrice,
};
export const SubscriptionCardEverydayPlusWithPromotion = Template.bind({});
SubscriptionCardEverydayPlusWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'SubscriptionCard',
		ratePlanKey: 'EverydayPlus',
	},
	amount: subscriptionCardEverydayPlus.fullPrice,
	promotion: subscriptionCardEverydayPlus.promotion,
};
export const SubscriptionCardSixdayPlus = Template.bind({});
SubscriptionCardSixdayPlus.args = {
	productAndRatePlan: {
		productKey: 'SubscriptionCard',
		ratePlanKey: 'SixdayPlus',
	},
	amount: subscriptionCardSixdayPlus.fullPrice,
};
export const SubscriptionCardSixdayPlusWithPromotion = Template.bind({});
SubscriptionCardSixdayPlusWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'SubscriptionCard',
		ratePlanKey: 'SixdayPlus',
	},
	amount: subscriptionCardSixdayPlus.fullPrice,
	promotion: subscriptionCardSixdayPlus.promotion,
};
export const SubscriptionCardWeekendPlus = Template.bind({});
SubscriptionCardWeekendPlus.args = {
	productAndRatePlan: {
		productKey: 'SubscriptionCard',
		ratePlanKey: 'WeekendPlus',
	},
	amount: subscriptionCardWeekendPlus.fullPrice,
};
export const SubscriptionCardWeekendPlusWithPromotion = Template.bind({});
SubscriptionCardWeekendPlusWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'SubscriptionCard',
		ratePlanKey: 'WeekendPlus',
	},
	amount: subscriptionCardWeekendPlus.fullPrice,
	promotion: subscriptionCardWeekendPlus.promotion,
};
export const SubscriptionCardSaturdayPlus = Template.bind({});
SubscriptionCardSaturdayPlus.args = {
	productAndRatePlan: {
		productKey: 'SubscriptionCard',
		ratePlanKey: 'SaturdayPlus',
	},
	amount: subscriptionCardSaturdayPlus.fullPrice,
};
export const SubscriptionCardSaturdayPlusWithPromotion = Template.bind({});
SubscriptionCardSaturdayPlusWithPromotion.args = {
	productAndRatePlan: {
		productKey: 'SubscriptionCard',
		ratePlanKey: 'SaturdayPlus',
	},
	amount: subscriptionCardSaturdayPlus.fullPrice,
	promotion: subscriptionCardSaturdayPlus.promotion,
};
export const SubscriptionCardSunday = Template.bind({});
SubscriptionCardSunday.args = {
	productAndRatePlan: { productKey: 'SubscriptionCard', ratePlanKey: 'Sunday' },
	amount: subscriptionCardSunday.fullPrice,
};
export const SubscriptionCardSundayWithPromotion = Template.bind({});
SubscriptionCardSundayWithPromotion.args = {
	productAndRatePlan: { productKey: 'SubscriptionCard', ratePlanKey: 'Sunday' },
	amount: subscriptionCardSunday.fullPrice,
	promotion: subscriptionCardSunday.promotion,
};
