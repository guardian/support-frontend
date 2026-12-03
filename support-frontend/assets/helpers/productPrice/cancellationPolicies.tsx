import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import {
	contributionsTermsLinks,
	digitalPlusTermsLink,
	guardianAdLiteTermsLink,
	guardianHelpCentreLink,
	guardianWeeklyTermsLink,
	manageAccountLink,
	paperTermsLink,
	supporterPlusTermsLink,
} from 'helpers/legal';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { textLink } from 'helpers/utilities/textLink';

const getTerms = (copy: string, productKey: ActiveProductKey) => {
	switch (productKey) {
		case 'Contribution':
			return textLink(copy, contributionsTermsLinks['GBPCountries']);
		case 'GuardianAdLite':
			return textLink(copy, guardianAdLiteTermsLink);
		case 'SupporterPlus':
			return textLink(copy, supporterPlusTermsLink);
		case 'DigitalSubscription':
			return textLink(copy, digitalPlusTermsLink);
		case 'GuardianWeeklyDomestic':
		case 'GuardianWeeklyRestOfWorld':
			return textLink(copy, guardianWeeklyTermsLink);
		case 'HomeDelivery':
		case 'SubscriptionCard':
		case 'NationalDelivery':
			return textLink(copy, paperTermsLink);
		case 'OneTimeContribution':
		case 'Patron':
			return textLink(copy, guardianHelpCentreLink); // default to help centre for oneTime
	}
};

const digitalMonthlyAnnual = (productKey: ActiveProductKey): JSX.Element => (
	<>
		Cooling-off rights: you can cancel with immediate effect within 14 days of
		sign-up: see more detail {getTerms('here', productKey)}.
	</>
);
const studentAnnual = (productKey: ActiveProductKey): JSX.Element => (
	<>
		This subscription does not auto-renew. If you cancel within 14 days of
		sign-up, you will receive a full refund and your subscription will stop
		immediately. To cancel, go to{' '}
		{textLink('Manage My Account', manageAccountLink)} or see our{' '}
		{getTerms('Terms', productKey)}.
	</>
);
const guardianWeekly = (productKey: ActiveProductKey): JSX.Element => (
	<>
		Cooling-off rights: you can cancel with immediate effect anytime from
		sign-up until 14 days after you receive your first magazine: see more detail{' '}
		{getTerms('here', productKey)}.
	</>
);
const paperMonthly = (productKey: ActiveProductKey): JSX.Element => (
	<>
		Cooling-off rights: you can cancel with immediate effect anytime from
		sign-up until 14 days after you receive or are entitled to collect your
		first newspaper: see more detail {getTerms('here', productKey)}.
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
): JSX.Element => {
	return (
		<>
			Cooling-off rights: you can cancel with immediate effect anytime from
			sign-up until 14 days after you receive your first magazine. You can also
			cancel with immediate effect within 14 days of your first higher payment:
			see more detail {getTerms('here', productKey)}.
		</>
	);
};
const promotionGuardianWeeklyAnnual = (
	productKey: ActiveProductKey,
): JSX.Element => {
	return (
		<>
			Cooling-off rights: you can cancel with immediate effect anytime from
			sign-up until 14 days after you receive your first magazine and within 14
			days of your first higher payment: see more detail{' '}
			{getTerms('here', productKey)}.
		</>
	);
};
const promotionPaper = (productKey: ActiveProductKey): JSX.Element => {
	return (
		<>
			Cooling-off rights: you can cancel with immediate effect anytime from
			sign-up until 14 days after you receive or are entitled to collect your
			first newspaper. You can also cancel with immediate effect within 14 days
			of your first higher payment: see more detail{' '}
			{getTerms('here', productKey)}.
		</>
	);
};

type PolicyElement = Partial<
	Record<ActiveProductKey, Partial<Record<ActiveRatePlanKey, JSX.Element>>>
>;

const getCancellation = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): JSX.Element | undefined => {
	const cancellation: PolicyElement = {
		GuardianAdLite: {
			Monthly: digitalMonthlyAnnual(productKey),
		},
		SupporterPlus: {
			Monthly: digitalMonthlyAnnual(productKey),
			Annual: digitalMonthlyAnnual(productKey),
			OneYearStudent: studentAnnual(productKey),
		},
		DigitalSubscription: {
			Monthly: digitalMonthlyAnnual(productKey),
			Annual: digitalMonthlyAnnual(productKey),
		},
		GuardianWeeklyDomestic: {
			MonthlyPlus: guardianWeekly(productKey),
			QuarterlyPlus: guardianWeekly(productKey),
			AnnualPlus: guardianWeekly(productKey),
			ThreeMonthGift: guardianWeeklyGift(),
			OneYearGift: guardianWeeklyGift(),
		},
		GuardianWeeklyRestOfWorld: {
			MonthlyPlus: guardianWeekly(productKey),
			QuarterlyPlus: guardianWeekly(productKey),
			AnnualPlus: guardianWeekly(productKey),
			ThreeMonthGift: guardianWeeklyGift(),
			OneYearGift: guardianWeeklyGift(),
		},
		SubscriptionCard: {
			EverydayPlus: paperMonthly(productKey),
			SixdayPlus: paperMonthly(productKey),
			WeekendPlus: paperMonthly(productKey),
			SaturdayPlus: paperMonthly(productKey),
		},
		NationalDelivery: {
			EverydayPlus: paperMonthly(productKey),
			SixdayPlus: paperMonthly(productKey),
			WeekendPlus: paperMonthly(productKey),
			SaturdayPlus: paperMonthly(productKey),
		},
		HomeDelivery: {
			EverydayPlus: paperMonthly(productKey),
			SixdayPlus: paperMonthly(productKey),
			WeekendPlus: paperMonthly(productKey),
			SaturdayPlus: paperMonthly(productKey),
		},
	};
	return cancellation[productKey]?.[ratePlanKey];
};

function getPromotionalCancellation(
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): JSX.Element | undefined {
	const promotionCancellation: PolicyElement = {
		GuardianAdLite: {
			Monthly: digitalMonthlyAnnual(productKey),
		},
		SupporterPlus: {
			Monthly: digitalMonthlyAnnual(productKey),
			Annual: digitalMonthlyAnnual(productKey),
			OneYearStudent: studentAnnual(productKey),
		},
		DigitalSubscription: {
			Monthly: digitalMonthlyAnnual(productKey),
			Annual: digitalMonthlyAnnual(productKey),
		},
		GuardianWeeklyDomestic: {
			MonthlyPlus: promotionGuardianWeeklyMonthlyQuarterly(productKey),
			QuarterlyPlus: promotionGuardianWeeklyMonthlyQuarterly(productKey),
			AnnualPlus: promotionGuardianWeeklyAnnual(productKey),
			ThreeMonthGift: guardianWeeklyGift(),
			OneYearGift: guardianWeeklyGift(),
		},
		GuardianWeeklyRestOfWorld: {
			MonthlyPlus: promotionGuardianWeeklyMonthlyQuarterly(productKey),
			QuarterlyPlus: promotionGuardianWeeklyMonthlyQuarterly(productKey),
			AnnualPlus: promotionGuardianWeeklyAnnual(productKey),
			ThreeMonthGift: guardianWeeklyGift(),
			OneYearGift: guardianWeeklyGift(),
		},
		SubscriptionCard: {
			EverydayPlus: promotionPaper(productKey),
			SixdayPlus: promotionPaper(productKey),
			WeekendPlus: promotionPaper(productKey),
			SaturdayPlus: promotionPaper(productKey),
		},
		NationalDelivery: {
			EverydayPlus: promotionPaper(productKey),
			SixdayPlus: promotionPaper(productKey),
			WeekendPlus: promotionPaper(productKey),
			SaturdayPlus: promotionPaper(productKey),
		},
		HomeDelivery: {
			EverydayPlus: promotionPaper(productKey),
			SixdayPlus: promotionPaper(productKey),
			WeekendPlus: promotionPaper(productKey),
			SaturdayPlus: promotionPaper(productKey),
		},
	};
	return promotionCancellation[productKey]?.[ratePlanKey];
}

export function getCancellationPolicy(
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	promotion?: PromoWithCatalogInformation,
): JSX.Element | undefined {
	const isValidPromotion = promotion?.discount?.amount !== undefined;
	return isValidPromotion
		? getPromotionalCancellation(productKey, ratePlanKey)
		: getCancellation(productKey, ratePlanKey);
}
