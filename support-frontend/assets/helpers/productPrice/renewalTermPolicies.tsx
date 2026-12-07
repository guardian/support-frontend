import { getCurrencyByCode } from '@modules/internationalisation/currency';
import type { RecurringBillingPeriod } from '@modules/product/billingPeriod';
import { BillingPeriod } from '@modules/product/billingPeriod';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import dayjs from 'dayjs';
import { simpleFormatAmount } from 'helpers/forms/checkouts';
import { manageAccountLink } from 'helpers/legal';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import type { ActivePaperProductOptions } from 'helpers/productCatalogToProductOption';
import { formatUserDate } from 'helpers/utilities/dateConversions';
import {
	getDateWithOrdinal,
	getLongMonth,
} from 'helpers/utilities/dateFormatting';
import { textLink } from 'helpers/utilities/textLink';
import { getProductFirstDeliveryDate } from 'pages/[countryGroupId]/checkout/helpers/deliveryDays';
import {
	getBillingPeriodNoun,
	getNumberOfMonthsInPeriod,
	ratePlanToBillingPeriod,
} from './billingPeriods';
import type { PromoDiscount } from './discountedPrice';
import {
	getDiscountedPrice,
	getNumberOfDiscountedPeriods,
} from './discountedPrice';
import { monthlyEquivalentPrice } from './monthlyEquivalentPrice';

export const promotionExpiryDateFormat = 'dddd, MMMM D, YYYY';

const formatAsGBP = (amount: number) =>
	simpleFormatAmount(getCurrencyByCode('GBP'), amount);

const getFirstPaymentDate = (
	productKey: ActiveProductKey,
	paperProductOptions?: ActivePaperProductOptions,
): Date => {
	// paper and weekly are in line with first delivery
	// all digital subscriptions (including GuardianAdLite) start from today
	if (productKey === 'GuardianAdLite') {
		return new Date();
	} else {
		return (
			getProductFirstDeliveryDate(productKey, paperProductOptions) ?? new Date()
		);
	}
};

export const getPromotionExpiryDate = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	durationMonths: number,
) => {
	const firstPaymentDate = dayjs(
		getFirstPaymentDate(productKey, ratePlanKey as ActivePaperProductOptions),
	);
	return firstPaymentDate
		.add(durationMonths, 'month')
		.format(promotionExpiryDateFormat);
};

const contributionMonthly = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): JSX.Element => {
	const firstPaymentDate = getFirstPaymentDate(
		productKey,
		ratePlanKey as ActivePaperProductOptions,
	);
	return (
		<>
			This payment auto-renews monthly until you cancel. You can cancel your
			auto-renewal at any time. We will attempt to take payment on the{' '}
			{getDateWithOrdinal(firstPaymentDate)} day of every month. Payments may
			take up to 6 days to be recorded in your bank account. To cancel or change
			how much you give, go to{' '}
			{textLink('Manage My Account', manageAccountLink)}.
		</>
	);
};

const digitalMonthly = (fullPrice: number): JSX.Element => (
	<>
		Subscription <strong>auto-renews monthly</strong>. Pay{' '}
		<strong>{formatAsGBP(fullPrice)}/month</strong>, unless you cancel. We'll
		remind you every 6 months, 1 week before your subscription auto-renews. To
		stop auto-renewal, cancel via{' '}
		{textLink('Manage My Account', manageAccountLink)} before your next renewal
		date.
	</>
);
const printMonthly = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	fullPrice: number,
): JSX.Element => {
	const firstPaymentDate = getFirstPaymentDate(
		productKey,
		ratePlanKey as ActivePaperProductOptions,
	);
	return (
		<>
			Subscription <strong>auto-renews monthly</strong>. Your first payment will
			be taken on {formatUserDate(firstPaymentDate)}. You'll pay{' '}
			<strong>{formatAsGBP(fullPrice)}/month</strong>, unless you cancel. We'll
			remind you every 6 months, 1 week before your subscription auto-renews. To
			stop auto-renewal, cancel via{' '}
			{textLink('Manage My Account', manageAccountLink)} before your next
			renewal date.
		</>
	);
};

const contributionAnnual = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): JSX.Element => {
	const firstPaymentDate = getFirstPaymentDate(
		productKey,
		ratePlanKey as ActivePaperProductOptions,
	);
	return (
		<>
			This payment auto-renews every year until you cancel. You can cancel your
			auto-renewal at any time. We will attempt to take payment on the{' '}
			{getDateWithOrdinal(firstPaymentDate)} day of{' '}
			{getLongMonth(firstPaymentDate)} every year. Payments may take up to 6
			days to be recorded in your bank account. To cancel or change how much you
			give, go to {textLink('Manage My Account', manageAccountLink)}.
		</>
	);
};

const digitalAnnual = (fullPrice: number): JSX.Element => {
	const monthlyEquivalent = monthlyEquivalentPrice(
		fullPrice,
		BillingPeriod.Annual,
	);
	return (
		<>
			Subscription <strong>auto-renews annually</strong>. Pay{' '}
			<strong>{formatAsGBP(fullPrice)}/year</strong>, unless you cancel (if
			payments were due monthly this would be {formatAsGBP(monthlyEquivalent)}
			/month). We'll send you a reminder 14 and 7 days before each renewal. To
			stop auto-renewal, cancel via{' '}
			{textLink('Manage My Account', manageAccountLink)} before your next
			renewal date.
		</>
	);
};

const printAnnual = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	fullPrice: number,
): JSX.Element => {
	const firstPaymentDate = getFirstPaymentDate(
		productKey,
		ratePlanKey as ActivePaperProductOptions,
	);
	const monthlyEquivalent = monthlyEquivalentPrice(
		fullPrice,
		BillingPeriod.Annual,
	);
	return (
		<>
			Subscription <strong>auto-renews annually</strong>. Your first payment
			will be taken on {formatUserDate(firstPaymentDate)}. You'll pay{' '}
			<strong>{formatAsGBP(fullPrice)}/year</strong>, unless you cancel (if
			payments were due monthly this would be {formatAsGBP(monthlyEquivalent)}
			/month). We'll send you a reminder 14 and 7 days before each renewal. To
			stop auto-renewal, cancel via{' '}
			{textLink('Manage My Account', manageAccountLink)} before your next
			renewal date.
		</>
	);
};

const printQuarterly = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	fullPrice: number,
): JSX.Element => {
	const firstPaymentDate = getFirstPaymentDate(
		productKey,
		ratePlanKey as ActivePaperProductOptions,
	);
	const monthlyEquivalent = monthlyEquivalentPrice(
		fullPrice,
		BillingPeriod.Quarterly,
	);
	return (
		<>
			Subscription <strong>auto-renews quarterly</strong>. Your first payment
			will be taken on {formatUserDate(firstPaymentDate)}. You'll pay{' '}
			<strong>{formatAsGBP(fullPrice)}/quarter</strong>, unless you cancel (if
			payments were due monthly this would be {formatAsGBP(monthlyEquivalent)}
			/month). We'll remind you every 6 months, 1 week before your subscription
			auto-renews. To stop auto-renewal, cancel via{' '}
			{textLink('Manage My Account', manageAccountLink)} before your next
			renewal date.
		</>
	);
};

type RenewalTermDetailProps = {
	discountedPrice: number;
	durationPeriods: number;
	periodName: string;
	expiry: string;
	firstPaymentDate: string;
	discountMonthlyEquivalent: number;
	monthlyEquivalent: number;
};
const renewalTermDetail = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	amount: number,
	discount: PromoDiscount,
): RenewalTermDetailProps => {
	const billingPeriod = ratePlanToBillingPeriod(
		ratePlanKey,
	) as RecurringBillingPeriod;
	const { durationMonths } = discount;
	const durationPeriods = getNumberOfDiscountedPeriods(
		durationMonths,
		billingPeriod,
	);
	const periodNoun = getBillingPeriodNoun(billingPeriod);
	const periodName = durationPeriods > 1 ? `${periodNoun}s` : periodNoun;
	const expiry = getPromotionExpiryDate(
		productKey,
		ratePlanKey,
		durationPeriods * getNumberOfMonthsInPeriod(billingPeriod),
	);

	const discountedPrice =
		Math.round(getDiscountedPrice(amount, discount, billingPeriod) * 100) / 100;
	const discountMonthlyEquivalent = monthlyEquivalentPrice(
		discountedPrice,
		billingPeriod,
	);
	const monthlyEquivalent = monthlyEquivalentPrice(amount, billingPeriod);
	const firstPaymentDate = formatUserDate(
		getFirstPaymentDate(productKey, ratePlanKey as ActivePaperProductOptions),
	);
	return {
		discountedPrice,
		durationPeriods,
		periodName,
		expiry,
		firstPaymentDate,
		discountMonthlyEquivalent,
		monthlyEquivalent,
	};
};

const promotionDigitalMonthly = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	amount: number,
	promotion: PromoWithCatalogInformation,
	contribution?: number,
): JSX.Element => {
	const { discount } = promotion;
	if (!discount) {
		const totalAmount =
			productKey === 'SupporterPlus' ? amount + (contribution ?? 0) : amount;
		return digitalMonthly(totalAmount);
	}
	const { discountedPrice, durationPeriods, periodName, expiry } =
		renewalTermDetail(productKey, ratePlanKey, amount, discount);
	const validContribution =
		productKey === 'SupporterPlus' ? contribution ?? 0 : 0;
	const fullPrice = amount + validContribution;
	const discountPrice = discountedPrice + validContribution;
	return (
		<>
			Subscription <strong>auto-renews monthly</strong>. Pay{' '}
			<strong>{formatAsGBP(discountPrice)}/month</strong> for{' '}
			<strong>
				{durationPeriods} {periodName}
			</strong>
			, then <strong>{formatAsGBP(fullPrice)}/month</strong> from{' '}
			<strong>{expiry}</strong>, unless you cancel. We'll remind you 1 week
			before your first higher payment, then every 6 months, 1 week before your
			subscription auto-renews. To stop auto-renewal, cancel via{' '}
			{textLink('Manage My Account', manageAccountLink)} before your next
			renewal date.
		</>
	);
};
const promotionPrintMonthly = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	fullPrice: number,
	promotion: PromoWithCatalogInformation,
): JSX.Element => {
	const { discount } = promotion;
	if (!discount) {
		return printMonthly(productKey, ratePlanKey, fullPrice);
	}
	const {
		discountedPrice,
		durationPeriods,
		periodName,
		expiry,
		firstPaymentDate,
	} = renewalTermDetail(productKey, ratePlanKey, fullPrice, discount);
	return (
		<>
			Subscription <strong>auto-renews monthly</strong>. Your first payment will
			be taken on <strong>{firstPaymentDate}</strong>. You'll pay{' '}
			<strong>{formatAsGBP(discountedPrice)}/month</strong> for{' '}
			<strong>
				{durationPeriods} {periodName}
			</strong>
			, then <strong>{formatAsGBP(fullPrice)}/month</strong> from{' '}
			<strong>{expiry}</strong>, unless you cancel. We'll remind you 1 week
			before your first higher payment, then every 6 months, 1 week before your
			subscription auto-renews. To stop auto-renewal, cancel via{' '}
			{textLink('Manage My Account', manageAccountLink)} before your next
			renewal date.
		</>
	);
};

const promotionPrintQuarterly = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	fullPrice: number,
	promotion: PromoWithCatalogInformation,
): JSX.Element => {
	const { discount } = promotion;
	if (!discount) {
		return printQuarterly(productKey, ratePlanKey, fullPrice);
	}
	const {
		discountedPrice,
		periodName,
		durationPeriods,
		expiry,
		firstPaymentDate,
		discountMonthlyEquivalent,
		monthlyEquivalent,
	} = renewalTermDetail(productKey, ratePlanKey, fullPrice, discount);
	return (
		<>
			Subscription <strong>auto-renews quarterly</strong>. Your first payment
			will be taken on {firstPaymentDate}. You'll pay{' '}
			<strong>{formatAsGBP(discountedPrice)}/quarter</strong> for{' '}
			<strong>
				{durationPeriods} {periodName}
			</strong>
			, then <strong>{formatAsGBP(fullPrice)}/quarter</strong> from{' '}
			<strong>{expiry}</strong>, unless you cancel (if payments were due monthly
			this would be {formatAsGBP(discountMonthlyEquivalent)}/month for{' '}
			{durationPeriods} {periodName}, then {formatAsGBP(monthlyEquivalent)}
			/month). We'll remind you 1 week before your first higher payment, then
			every 6 months, 1 week before your subscription auto-renews. To stop
			auto-renewal, cancel via{' '}
			{textLink('Manage My Account', manageAccountLink)} before your next
			renewal date.
		</>
	);
};
const promotionDigitalAnnual = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	amount: number,
	promotion: PromoWithCatalogInformation,
	contribution?: number,
): JSX.Element => {
	const { discount } = promotion;
	if (!discount) {
		const totalAmount =
			productKey === 'SupporterPlus' ? amount + (contribution ?? 0) : amount;
		return digitalAnnual(totalAmount);
	}
	const { discountedPrice, periodName, durationPeriods, expiry } =
		renewalTermDetail(productKey, ratePlanKey, amount, discount);
	const billingPeriod = ratePlanToBillingPeriod(
		ratePlanKey,
	) as RecurringBillingPeriod;
	const validContribution =
		productKey === 'SupporterPlus' ? contribution ?? 0 : 0;
	const fullPrice = amount + validContribution;
	const fullPriceMonthlyEquivalent = monthlyEquivalentPrice(
		fullPrice,
		billingPeriod,
	);
	const discountPrice = discountedPrice + validContribution;
	const discountPriceMonthlyEquivalent = monthlyEquivalentPrice(
		discountPrice,
		billingPeriod,
	);
	return (
		<>
			Subscription <strong>auto-renews annually</strong>. Pay{' '}
			<strong>{formatAsGBP(discountPrice)}/year</strong> for{' '}
			<strong>
				{durationPeriods} {periodName}
			</strong>
			, then <strong>{formatAsGBP(fullPrice)}/year</strong> from{' '}
			<strong>{expiry}</strong>, unless you cancel (if payments were due monthly
			this would be {formatAsGBP(discountPriceMonthlyEquivalent)}/month for{' '}
			{durationPeriods} {periodName}, then{' '}
			{formatAsGBP(fullPriceMonthlyEquivalent)}
			/month). We'll send you a reminder 14 and 7 days before each renewal. To
			stop auto-renewal, cancel via{' '}
			{textLink('Manage My Account', manageAccountLink)} before your next
			renewal date.
		</>
	);
};
const promotionPrintAnnual = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	amount: number,
	promotion: PromoWithCatalogInformation,
	contribution?: number,
): JSX.Element => {
	const { discount } = promotion;
	if (!discount) {
		const totalAmount =
			productKey === 'SupporterPlus' ? amount + (contribution ?? 0) : amount;
		return digitalAnnual(totalAmount);
	}
	const {
		discountedPrice,
		periodName,
		durationPeriods,
		expiry,
		firstPaymentDate,
	} = renewalTermDetail(productKey, ratePlanKey, amount, discount);
	const billingPeriod = ratePlanToBillingPeriod(
		ratePlanKey,
	) as RecurringBillingPeriod;
	const validContribution =
		productKey === 'SupporterPlus' ? contribution ?? 0 : 0;
	const fullPrice = amount + validContribution;
	const fullPriceMonthlyEquivalent = monthlyEquivalentPrice(
		fullPrice,
		billingPeriod,
	);
	const discountPrice = discountedPrice + validContribution;
	const discountPriceMonthlyEquivalent = monthlyEquivalentPrice(
		discountPrice,
		billingPeriod,
	);
	return (
		<>
			Subscription <strong>auto-renews annually</strong>. Your first payment
			will be taken on {firstPaymentDate}. You'll pay{' '}
			<strong>{formatAsGBP(discountPrice)}/year</strong> for{' '}
			<strong>
				{durationPeriods} {periodName}
			</strong>
			, then <strong>{formatAsGBP(fullPrice)}/year</strong> from{' '}
			<strong>{expiry}</strong>, unless you cancel (if payments were due monthly
			this would be {formatAsGBP(discountPriceMonthlyEquivalent)}/month for{' '}
			{durationPeriods} {periodName}, then{' '}
			{formatAsGBP(fullPriceMonthlyEquivalent)}
			/month). We'll send you a reminder 14 and 7 days before each renewal. To
			stop auto-renewal, cancel via{' '}
			{textLink('Manage My Account', manageAccountLink)} before your next
			renewal date.
		</>
	);
};
type Policy = Partial<
	Record<ActiveProductKey, Partial<Record<ActiveRatePlanKey, JSX.Element>>>
>;

function getRenewalTerm(
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	fullPrice: number,
): JSX.Element | undefined {
	const renewalTerms: Policy = {
		Contribution: {
			Monthly: contributionMonthly(productKey, ratePlanKey),
			Annual: contributionAnnual(productKey, ratePlanKey),
		},
		GuardianAdLite: {
			Monthly: digitalMonthly(fullPrice),
		},
		SupporterPlus: {
			Monthly: digitalMonthly(fullPrice),
			MonthlyTaxExclusive: digitalMonthly(fullPrice),
			Annual: digitalAnnual(fullPrice),
			AnnualTaxExclusive: digitalAnnual(fullPrice),
		},
		DigitalSubscription: {
			Monthly: digitalMonthly(fullPrice),
			MonthlyTaxExclusive: digitalMonthly(fullPrice),
			Annual: digitalAnnual(fullPrice),
			AnnualTaxExclusive: digitalAnnual(fullPrice),
		},
		GuardianWeeklyDomestic: {
			MonthlyPlus: printMonthly(productKey, ratePlanKey, fullPrice),
			QuarterlyPlus: printQuarterly(productKey, ratePlanKey, fullPrice),
			AnnualPlus: printAnnual(productKey, ratePlanKey, fullPrice),
		},
		GuardianWeeklyRestOfWorld: {
			MonthlyPlus: printMonthly(productKey, ratePlanKey, fullPrice),
			QuarterlyPlus: printQuarterly(productKey, ratePlanKey, fullPrice),
			AnnualPlus: printAnnual(productKey, ratePlanKey, fullPrice),
		},
		HomeDelivery: {
			EverydayPlus: printMonthly(productKey, ratePlanKey, fullPrice),
			SixdayPlus: printMonthly(productKey, ratePlanKey, fullPrice),
			WeekendPlus: printMonthly(productKey, ratePlanKey, fullPrice),
			SaturdayPlus: printMonthly(productKey, ratePlanKey, fullPrice),
		},
		NationalDelivery: {
			EverydayPlus: printMonthly(productKey, ratePlanKey, fullPrice),
			SixdayPlus: printMonthly(productKey, ratePlanKey, fullPrice),
			WeekendPlus: printMonthly(productKey, ratePlanKey, fullPrice),
			SaturdayPlus: printMonthly(productKey, ratePlanKey, fullPrice),
		},
		SubscriptionCard: {
			EverydayPlus: printMonthly(productKey, ratePlanKey, fullPrice),
			SixdayPlus: printMonthly(productKey, ratePlanKey, fullPrice),
			WeekendPlus: printMonthly(productKey, ratePlanKey, fullPrice),
			SaturdayPlus: printMonthly(productKey, ratePlanKey, fullPrice),
		},
	};
	return renewalTerms[productKey]?.[ratePlanKey];
}

function getPromotionalRenewalTerm(
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	amount: number,
	promotion: PromoWithCatalogInformation,
	contribution?: number,
): JSX.Element | undefined {
	const promotionDigitalAnnualTerms = promotionDigitalAnnual(
		productKey,
		ratePlanKey,
		amount,
		promotion,
		contribution,
	);
	const promotionPrintAnnualTerms = promotionPrintAnnual(
		productKey,
		ratePlanKey,
		amount,
		promotion,
		contribution,
	);
	const promotionDigitalMonthlyTerms = promotionDigitalMonthly(
		productKey,
		ratePlanKey,
		amount,
		promotion,
		contribution,
	);
	const promotionPrintMonthlyTerms = promotionPrintMonthly(
		productKey,
		ratePlanKey,
		amount,

		promotion,
	);
	const promotionPrintQuarterlyTerms = promotionPrintQuarterly(
		productKey,
		ratePlanKey,
		amount,
		promotion,
	);
	const promotionRenewalTerms: Policy = {
		GuardianAdLite: {
			Monthly: promotionDigitalMonthlyTerms,
		},
		SupporterPlus: {
			Monthly: promotionDigitalMonthlyTerms,
			MonthlyTaxExclusive: promotionDigitalMonthlyTerms,
			Annual: promotionDigitalAnnualTerms,
			AnnualTaxExclusive: promotionDigitalAnnualTerms,
		},
		DigitalSubscription: {
			Monthly: promotionDigitalMonthlyTerms,
			MonthlyTaxExclusive: promotionDigitalMonthlyTerms,
			Annual: promotionDigitalAnnualTerms,
			AnnualTaxExclusive: promotionDigitalAnnualTerms,
		},
		GuardianWeeklyDomestic: {
			MonthlyPlus: promotionPrintMonthlyTerms,
			QuarterlyPlus: promotionPrintQuarterlyTerms,
			AnnualPlus: promotionPrintAnnualTerms,
		},
		GuardianWeeklyRestOfWorld: {
			MonthlyPlus: promotionPrintMonthlyTerms,
			QuarterlyPlus: promotionPrintQuarterlyTerms,
			AnnualPlus: promotionPrintAnnualTerms,
		},
		HomeDelivery: {
			EverydayPlus: promotionPrintMonthlyTerms,
			SixdayPlus: promotionPrintMonthlyTerms,
			WeekendPlus: promotionPrintMonthlyTerms,
			SaturdayPlus: promotionPrintMonthlyTerms,
		},
		NationalDelivery: {
			EverydayPlus: promotionPrintMonthlyTerms,
			SixdayPlus: promotionPrintMonthlyTerms,
			WeekendPlus: promotionPrintMonthlyTerms,
			SaturdayPlus: promotionPrintMonthlyTerms,
		},
		SubscriptionCard: {
			EverydayPlus: promotionPrintMonthlyTerms,
			SixdayPlus: promotionPrintMonthlyTerms,
			WeekendPlus: promotionPrintMonthlyTerms,
			SaturdayPlus: promotionPrintMonthlyTerms,
		},
	};
	return promotionRenewalTerms[productKey]?.[ratePlanKey];
}

export function getRenewalTermPolicy(
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	amount: number,
	promotion?: PromoWithCatalogInformation,
	contribution?: number,
) {
	const isValidPromotion = promotion?.discount?.amount !== undefined;
	return isValidPromotion
		? getPromotionalRenewalTerm(
				productKey,
				ratePlanKey,
				amount,
				promotion,
				contribution,
		  )
		: getRenewalTerm(
				productKey,
				ratePlanKey,
				productKey === 'SupporterPlus' ? amount + (contribution ?? 0) : amount,
		  );
}
