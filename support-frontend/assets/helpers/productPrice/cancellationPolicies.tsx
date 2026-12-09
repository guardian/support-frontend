/* eslint-disable no-fallthrough -- the tsconfig's noFallthroughCasesInSwitch covers this, and unlike this rule it knows when an inner switch is exhaustive */
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import {
	guardianHelpCentreLink,
	manageAccountLink,
	supporterPlusTermsLink,
} from 'helpers/legal';
import type {
	ActiveProductAndRatePlanKey,
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { textLink } from 'helpers/utilities/textLink';
import { getPreContractLinkByProduct } from 'pages/supporter-plus-landing/components/preContractLink';

const getPreContractLink = (
	copy: string,
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
) => {
	const preContractLink = getPreContractLinkByProduct(productKey, ratePlanKey);
	if (!preContractLink) {
		return <>{copy}</>;
	}
	return textLink(copy, preContractLink);
};

const digitalAnnual = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): JSX.Element => (
	<>
		Cooling-off rights: you can cancel with immediate effect within 14 days of
		sign-up or each renewal: see more detail{' '}
		{getPreContractLink('here', productKey, ratePlanKey)}.
	</>
);
const digitalMonthly = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): JSX.Element => (
	<>
		Cooling-off rights: you can cancel with immediate effect within 14 days of
		sign-up: see more detail{' '}
		{getPreContractLink('here', productKey, ratePlanKey)}.
	</>
);
const studentAnnual = (): JSX.Element => (
	<>
		This subscription does not auto-renew. If you cancel within 14 days of
		sign-up, you will receive a full refund and your subscription will stop
		immediately. To cancel, go to{' '}
		{textLink('Manage My Account', manageAccountLink)} or see our{' '}
		{textLink('Terms', supporterPlusTermsLink)}.
	</>
);
const guardianWeekly = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): JSX.Element => (
	<>
		Cooling-off rights: you can cancel with immediate effect anytime from
		sign-up until 14 days after you receive your first magazine: see more detail{' '}
		{getPreContractLink('here', productKey, ratePlanKey)}.
	</>
);
const paperMonthly = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): JSX.Element => (
	<>
		Cooling-off rights: you can cancel with immediate effect anytime from
		sign-up until 14 days after you receive or are entitled to collect your
		first newspaper: see more detail{' '}
		{getPreContractLink('here', productKey, ratePlanKey)}.
	</>
);
const guardianWeeklyGift = (): JSX.Element => (
	<>
		This subscription does not auto-renew. If you cancel within 14 days of
		sign-up, you'll receive a full refund and your subscription will stop
		immediately. To cancel, contact{' '}
		{textLink('Customer Service', guardianHelpCentreLink)}.
	</>
);

const promotionGuardianWeeklyMonthlyQuarterly = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): JSX.Element => {
	return (
		<>
			Cooling-off rights: you can cancel with immediate effect anytime from
			sign-up until 14 days after you receive your first magazine. You can also
			cancel with immediate effect within 14 days of your first higher payment:
			see more detail {getPreContractLink('here', productKey, ratePlanKey)}.
		</>
	);
};
const promotionGuardianWeeklyAnnual = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): JSX.Element => {
	return (
		<>
			Cooling-off rights: you can cancel with immediate effect anytime from
			sign-up until 14 days after you receive your first magazine and within 14
			days of your first higher payment: see more detail{' '}
			{getPreContractLink('here', productKey, ratePlanKey)}.
		</>
	);
};
const promotionPaper = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): JSX.Element => {
	return (
		<>
			Cooling-off rights: you can cancel with immediate effect anytime from
			sign-up until 14 days after you receive or are entitled to collect your
			first newspaper. You can also cancel with immediate effect within 14 days
			of your first higher payment: see more detail{' '}
			{getPreContractLink('here', productKey, ratePlanKey)}.
		</>
	);
};

function getCancellation({
	productKey,
	ratePlanKey,
}: ActiveProductAndRatePlanKey): JSX.Element | undefined {
	switch (productKey) {
		case 'GuardianAdLite':
			switch (ratePlanKey) {
				// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- only one active plan today, but keep the switch so new plans must be handled
				case 'Monthly':
					return digitalMonthly(productKey, ratePlanKey);
			}
		case 'SupporterPlus':
			switch (ratePlanKey) {
				case 'Monthly':
					return digitalMonthly(productKey, ratePlanKey);
				case 'Annual':
					return digitalAnnual(productKey, ratePlanKey);
				case 'OneYearStudent':
					return studentAnnual();
				case 'AnnualTaxExclusive':
				case 'MonthlyTaxExclusive':
					return undefined;
			}
		case 'DigitalSubscription':
			switch (ratePlanKey) {
				case 'Monthly':
					return digitalMonthly(productKey, ratePlanKey);
				case 'Annual':
					return digitalAnnual(productKey, ratePlanKey);
				case 'AnnualTaxExclusive':
				case 'Discount':
				case 'MonthlyTaxExclusive':
				case 'OneYearGift':
				case 'Quarterly':
				case 'ThreeMonthGift':
					return undefined;
			}
		case 'GuardianWeeklyDomestic':
			switch (ratePlanKey) {
				case 'MonthlyPlus':
				case 'QuarterlyPlus':
				case 'AnnualPlus':
					return guardianWeekly(productKey, ratePlanKey);
				case 'ThreeMonthGift':
				case 'OneYearGift':
					return guardianWeeklyGift();
				case 'Annual':
				case 'AnnualPlusLegacy':
				case 'Discount':
				case 'Monthly':
				case 'MonthlyPlusLegacy':
				case 'Quarterly':
				case 'QuarterlyPlusLegacy':
					return undefined;
			}
		case 'GuardianWeeklyRestOfWorld':
			switch (ratePlanKey) {
				case 'MonthlyPlus':
				case 'QuarterlyPlus':
				case 'AnnualPlus':
					return guardianWeekly(productKey, ratePlanKey);
				case 'ThreeMonthGift':
				case 'OneYearGift':
					return guardianWeeklyGift();
				case 'Annual':
				case 'AnnualPlusLegacy':
				case 'Discount':
				case 'Monthly':
				case 'MonthlyPlusLegacy':
				case 'Quarterly':
				case 'QuarterlyPlusLegacy':
					return undefined;
			}
		case 'SubscriptionCard':
			switch (ratePlanKey) {
				case 'EverydayPlus':
				case 'SixdayPlus':
				case 'WeekendPlus':
				case 'SaturdayPlus':
					return paperMonthly(productKey, ratePlanKey);
				case 'Discount':
				case 'Everyday':
				case 'Saturday':
				case 'Sixday':
				case 'Sunday':
				case 'SundayPlus':
				case 'Weekend':
					return undefined;
			}
		case 'NationalDelivery':
			switch (ratePlanKey) {
				case 'EverydayPlus':
				case 'SixdayPlus':
				case 'WeekendPlus':
					return paperMonthly(productKey, ratePlanKey);
				case 'Discount':
				case 'Everyday':
				case 'Sixday':
				case 'Weekend':
					return undefined;
			}
		case 'HomeDelivery':
			switch (ratePlanKey) {
				case 'EverydayPlus':
				case 'SixdayPlus':
				case 'WeekendPlus':
				case 'SaturdayPlus':
					return paperMonthly(productKey, ratePlanKey);
				case 'Discount':
				case 'Everyday':
				case 'Saturday':
				case 'Sixday':
				case 'Sunday':
				case 'SundayPlus':
				case 'Weekend':
					return undefined;
			}
		case 'Contribution':
		case 'OneTimeContribution':
		case 'Patron':
			return undefined;
	}
}

function getPromotionalCancellation({
	productKey,
	ratePlanKey,
}: ActiveProductAndRatePlanKey): JSX.Element | undefined {
	switch (productKey) {
		case 'GuardianAdLite':
			switch (ratePlanKey) {
				// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- only one active plan today, but keep the switch so new plans must be handled
				case 'Monthly':
					return digitalMonthly(productKey, ratePlanKey);
			}
		case 'SupporterPlus':
			switch (ratePlanKey) {
				case 'Monthly':
					return digitalMonthly(productKey, ratePlanKey);
				case 'Annual':
					return digitalAnnual(productKey, ratePlanKey);
				case 'OneYearStudent':
					return studentAnnual();
				case 'AnnualTaxExclusive':
				case 'MonthlyTaxExclusive':
					return undefined;
			}
		case 'DigitalSubscription':
			switch (ratePlanKey) {
				case 'Monthly':
					return digitalMonthly(productKey, ratePlanKey);
				case 'Annual':
					return digitalAnnual(productKey, ratePlanKey);
				case 'AnnualTaxExclusive':
				case 'Discount':
				case 'MonthlyTaxExclusive':
				case 'OneYearGift':
				case 'Quarterly':
				case 'ThreeMonthGift':
					return undefined;
			}
		case 'GuardianWeeklyDomestic':
			switch (ratePlanKey) {
				case 'MonthlyPlus':
				case 'QuarterlyPlus':
					return promotionGuardianWeeklyMonthlyQuarterly(
						productKey,
						ratePlanKey,
					);
				case 'AnnualPlus':
					return promotionGuardianWeeklyAnnual(productKey, ratePlanKey);
				case 'ThreeMonthGift':
				case 'OneYearGift':
					return guardianWeeklyGift();
				case 'Annual':
				case 'AnnualPlusLegacy':
				case 'Discount':
				case 'Monthly':
				case 'MonthlyPlusLegacy':
				case 'Quarterly':
				case 'QuarterlyPlusLegacy':
					return undefined;
			}
		case 'GuardianWeeklyRestOfWorld':
			switch (ratePlanKey) {
				case 'MonthlyPlus':
				case 'QuarterlyPlus':
					return promotionGuardianWeeklyMonthlyQuarterly(
						productKey,
						ratePlanKey,
					);
				case 'AnnualPlus':
					return promotionGuardianWeeklyAnnual(productKey, ratePlanKey);
				case 'ThreeMonthGift':
				case 'OneYearGift':
					return guardianWeeklyGift();
				case 'Annual':
				case 'AnnualPlusLegacy':
				case 'Discount':
				case 'Monthly':
				case 'MonthlyPlusLegacy':
				case 'Quarterly':
				case 'QuarterlyPlusLegacy':
					return undefined;
			}
		case 'SubscriptionCard':
			switch (ratePlanKey) {
				case 'EverydayPlus':
				case 'SixdayPlus':
				case 'WeekendPlus':
				case 'SaturdayPlus':
					return promotionPaper(productKey, ratePlanKey);
				case 'Discount':
				case 'Everyday':
				case 'Saturday':
				case 'Sixday':
				case 'Sunday':
				case 'SundayPlus':
				case 'Weekend':
					return undefined;
			}
		case 'NationalDelivery':
			switch (ratePlanKey) {
				case 'EverydayPlus':
				case 'SixdayPlus':
				case 'WeekendPlus':
					return promotionPaper(productKey, ratePlanKey);
				case 'Discount':
				case 'Everyday':
				case 'Sixday':
				case 'Weekend':
					return undefined;
			}
		case 'HomeDelivery':
			switch (ratePlanKey) {
				case 'EverydayPlus':
				case 'SixdayPlus':
				case 'WeekendPlus':
				case 'SaturdayPlus':
					return promotionPaper(productKey, ratePlanKey);
				case 'Discount':
				case 'Everyday':
				case 'Saturday':
				case 'Sixday':
				case 'Sunday':
				case 'SundayPlus':
				case 'Weekend':
					return undefined;
			}
		case 'Contribution':
		case 'OneTimeContribution':
		case 'Patron':
			return undefined;
	}
}

export function getCancellationPolicy(
	productAndRatePlan: ActiveProductAndRatePlanKey,
	promotion?: PromoWithCatalogInformation,
): JSX.Element | undefined {
	const isValidPromotion = promotion?.discount?.amount !== undefined;
	return isValidPromotion
		? getPromotionalCancellation(productAndRatePlan)
		: getCancellation(productAndRatePlan);
}
