import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';

const paperProductsKeys: ActiveProductKey[] = [
	'NationalDelivery',
	'HomeDelivery',
	'SubscriptionCard',
] as const;

const guardianWeeklyKeys: ActiveProductKey[] = [
	'GuardianWeeklyDomestic',
	'GuardianWeeklyRestOfWorld',
] as const;

const contributionProductKeys: ActiveProductKey[] = [
	'SupporterPlus',
	'Contribution',
	'OneTimeContribution',
] as const;

const printProductsKeys: ActiveProductKey[] = [
	...paperProductsKeys,
	...guardianWeeklyKeys,
];

export function isPrintProduct(productKey: ActiveProductKey): boolean {
	return printProductsKeys.includes(productKey);
}

export function isDMCCPrintProduct(
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): boolean {
	const validWeeklyDmcc =
		productKey === 'GuardianWeeklyDomestic' &&
		[
			'MonthlyPlus',
			'QuarterlyPlus',
			'AnnualPlus',
			'OneYearGift',
			'ThreeMonthGift',
		].includes(ratePlanKey);
	const validPaperDmcc =
		paperProductsKeys.includes(productKey) &&
		[
			'EverydayPlus',
			'SixdayPlus',
			'WeekendPlus',
			'SaturdayPlus',
			'Sunday',
		].includes(ratePlanKey);
	return validWeeklyDmcc || validPaperDmcc;
}

export function isContributionOnlyProduct(
	productKey: ActiveProductKey,
): boolean {
	return productKey === 'Contribution';
}

export function isContributionProduct(productKey: ActiveProductKey): boolean {
	return contributionProductKeys.includes(productKey);
}

export function isGuardianWeeklyProduct(productKey: ActiveProductKey): boolean {
	return guardianWeeklyKeys.includes(productKey);
}

export function isGuardianWeeklyGiftProduct(
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): boolean {
	return (
		isGuardianWeeklyProduct(productKey) &&
		['ThreeMonthGift', 'OneYearGift'].includes(ratePlanKey)
	);
}

export function isGuardianWeeklyDigitalProduct(
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): boolean {
	return isGuardianWeeklyProduct(productKey) && ratePlanKey.endsWith('Plus');
}

export function isObserverProduct(
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): boolean {
	return (
		['HomeDelivery', 'SubscriptionCard'].includes(productKey) &&
		['Sunday'].includes(ratePlanKey)
	);
}
