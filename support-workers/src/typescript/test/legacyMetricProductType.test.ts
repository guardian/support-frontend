import { legacyMetricProductType } from '../lambdas/sendAcquisitionEventLambda';

test.each([
	['HomeDelivery', 'Paper'],
	['NationalDelivery', 'Paper'],
	['SubscriptionCard', 'Paper'],
	['DigitalSubscription', 'DigitalPack'],
	['Contribution', 'Contribution'],
	['SupporterPlus', 'SupporterPlus'],
	['TierThree', 'TierThree'],
	['GuardianWeeklyDomestic', 'GuardianWeekly'],
	['GuardianWeeklyRestOfWorld', 'GuardianWeekly'],
	['GuardianAdLite', 'GuardianAdLite'],
	['Patron', 'Patron'],
] as const)(
	'%s is reported to CloudWatch as the legacy product type %s',
	(productKey, legacyName) => {
		expect(legacyMetricProductType(productKey)).toBe(legacyName);
	},
);
