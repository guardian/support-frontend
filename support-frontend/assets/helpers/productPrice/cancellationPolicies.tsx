import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import {
	guardianHelpCentreLink,
	manageAccountLink,
	supporterPlusTermsLink,
} from 'helpers/legal';
import type {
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

type PolicyElement = Partial<
	Record<ActiveProductKey, Partial<Record<ActiveRatePlanKey, JSX.Element>>>
>;

const getCancellation = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): JSX.Element | undefined => {
	const cancellation: PolicyElement = {
		GuardianAdLite: {
			Monthly: digitalMonthly(productKey, ratePlanKey),
		},
		SupporterPlus: {
			Monthly: digitalMonthly(productKey, ratePlanKey),
			Annual: digitalAnnual(productKey, ratePlanKey),
			OneYearStudent: studentAnnual(),
		},
		DigitalSubscription: {
			Monthly: digitalMonthly(productKey, ratePlanKey),
			Annual: digitalAnnual(productKey, ratePlanKey),
		},
		GuardianWeeklyDomestic: {
			MonthlyPlus: guardianWeekly(productKey, ratePlanKey),
			QuarterlyPlus: guardianWeekly(productKey, ratePlanKey),
			AnnualPlus: guardianWeekly(productKey, ratePlanKey),
			ThreeMonthGift: guardianWeeklyGift(),
			OneYearGift: guardianWeeklyGift(),
		},
		GuardianWeeklyRestOfWorld: {
			MonthlyPlus: guardianWeekly(productKey, ratePlanKey),
			QuarterlyPlus: guardianWeekly(productKey, ratePlanKey),
			AnnualPlus: guardianWeekly(productKey, ratePlanKey),
			ThreeMonthGift: guardianWeeklyGift(),
			OneYearGift: guardianWeeklyGift(),
		},
		SubscriptionCard: {
			EverydayPlus: paperMonthly(productKey, ratePlanKey),
			SixdayPlus: paperMonthly(productKey, ratePlanKey),
			WeekendPlus: paperMonthly(productKey, ratePlanKey),
			SaturdayPlus: paperMonthly(productKey, ratePlanKey),
		},
		NationalDelivery: {
			EverydayPlus: paperMonthly(productKey, ratePlanKey),
			SixdayPlus: paperMonthly(productKey, ratePlanKey),
			WeekendPlus: paperMonthly(productKey, ratePlanKey),
			SaturdayPlus: paperMonthly(productKey, ratePlanKey),
		},
		HomeDelivery: {
			EverydayPlus: paperMonthly(productKey, ratePlanKey),
			SixdayPlus: paperMonthly(productKey, ratePlanKey),
			WeekendPlus: paperMonthly(productKey, ratePlanKey),
			SaturdayPlus: paperMonthly(productKey, ratePlanKey),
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
			Monthly: digitalMonthly(productKey, ratePlanKey),
		},
		SupporterPlus: {
			Monthly: digitalMonthly(productKey, ratePlanKey),
			Annual: digitalAnnual(productKey, ratePlanKey),
			OneYearStudent: studentAnnual(),
		},
		DigitalSubscription: {
			Monthly: digitalMonthly(productKey, ratePlanKey),
			Annual: digitalAnnual(productKey, ratePlanKey),
		},
		GuardianWeeklyDomestic: {
			MonthlyPlus: promotionGuardianWeeklyMonthlyQuarterly(
				productKey,
				ratePlanKey,
			),
			QuarterlyPlus: promotionGuardianWeeklyMonthlyQuarterly(
				productKey,
				ratePlanKey,
			),
			AnnualPlus: promotionGuardianWeeklyAnnual(productKey, ratePlanKey),
			ThreeMonthGift: guardianWeeklyGift(),
			OneYearGift: guardianWeeklyGift(),
		},
		GuardianWeeklyRestOfWorld: {
			MonthlyPlus: promotionGuardianWeeklyMonthlyQuarterly(
				productKey,
				ratePlanKey,
			),
			QuarterlyPlus: promotionGuardianWeeklyMonthlyQuarterly(
				productKey,
				ratePlanKey,
			),
			AnnualPlus: promotionGuardianWeeklyAnnual(productKey, ratePlanKey),
			ThreeMonthGift: guardianWeeklyGift(),
			OneYearGift: guardianWeeklyGift(),
		},
		SubscriptionCard: {
			EverydayPlus: promotionPaper(productKey, ratePlanKey),
			SixdayPlus: promotionPaper(productKey, ratePlanKey),
			WeekendPlus: promotionPaper(productKey, ratePlanKey),
			SaturdayPlus: promotionPaper(productKey, ratePlanKey),
		},
		NationalDelivery: {
			EverydayPlus: promotionPaper(productKey, ratePlanKey),
			SixdayPlus: promotionPaper(productKey, ratePlanKey),
			WeekendPlus: promotionPaper(productKey, ratePlanKey),
			SaturdayPlus: promotionPaper(productKey, ratePlanKey),
		},
		HomeDelivery: {
			EverydayPlus: promotionPaper(productKey, ratePlanKey),
			SixdayPlus: promotionPaper(productKey, ratePlanKey),
			WeekendPlus: promotionPaper(productKey, ratePlanKey),
			SaturdayPlus: promotionPaper(productKey, ratePlanKey),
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
