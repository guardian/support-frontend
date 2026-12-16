/* eslint-disable no-fallthrough -- the tsconfig's noFallthroughCasesInSwitch covers this, and unlike this rule it knows when an inner switch is exhaustive */
import { getCurrencyByCode } from '@modules/internationalisation/currency';
import type { RecurringBillingPeriod } from '@modules/product/billingPeriod';
import { BillingPeriod } from '@modules/product/billingPeriod';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import dayjs from 'dayjs';
import { simpleFormatAmount } from 'helpers/forms/checkouts';
import { manageAccountLink } from 'helpers/legal';
import type { ActiveProductAndRatePlanKey } from 'helpers/productCatalog';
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

const getFirstPaymentDate = ({
	productKey,
	ratePlanKey,
}: ActiveProductAndRatePlanKey): Date => {
	switch (productKey) {
		case 'HomeDelivery':
		case 'NationalDelivery':
		case 'SubscriptionCard':
			return getProductFirstDeliveryDate(productKey, ratePlanKey) ?? new Date();
		case 'Contribution':
		case 'DigitalSubscription':
		case 'GuardianAdLite':
		case 'GuardianWeeklyDomestic':
		case 'GuardianWeeklyRestOfWorld':
		case 'OneTimeContribution':
		case 'Patron':
		case 'SupporterPlus':
			return getProductFirstDeliveryDate(productKey) ?? new Date();
	}
};

export const getPromotionExpiryDate = (
	productAndRatePlan: ActiveProductAndRatePlanKey,
	durationMonths: number,
) => {
	const firstPaymentDate = dayjs(getFirstPaymentDate(productAndRatePlan));
	return firstPaymentDate
		.add(durationMonths, 'month')
		.format(promotionExpiryDateFormat);
};

const contributionMonthly = (
	productAndRatePlan: ActiveProductAndRatePlanKey,
): JSX.Element => {
	const firstPaymentDate = getFirstPaymentDate(productAndRatePlan);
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
	productAndRatePlan: ActiveProductAndRatePlanKey,
	fullPrice: number,
): JSX.Element => {
	const firstPaymentDate = getFirstPaymentDate(productAndRatePlan);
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
	productAndRatePlan: ActiveProductAndRatePlanKey,
): JSX.Element => {
	const firstPaymentDate = getFirstPaymentDate(productAndRatePlan);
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
	productAndRatePlan: ActiveProductAndRatePlanKey,
	fullPrice: number,
): JSX.Element => {
	const firstPaymentDate = getFirstPaymentDate(productAndRatePlan);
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
	productAndRatePlan: ActiveProductAndRatePlanKey,
	fullPrice: number,
): JSX.Element => {
	const firstPaymentDate = getFirstPaymentDate(productAndRatePlan);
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
	productAndRatePlan: ActiveProductAndRatePlanKey,
	amount: number,
	discount: PromoDiscount,
): RenewalTermDetailProps => {
	const billingPeriod = ratePlanToBillingPeriod(
		productAndRatePlan.ratePlanKey,
	) as RecurringBillingPeriod;
	const { durationMonths } = discount;
	const durationPeriods = getNumberOfDiscountedPeriods(
		durationMonths,
		billingPeriod,
	);
	const periodNoun = getBillingPeriodNoun(billingPeriod);
	const periodName = durationPeriods > 1 ? `${periodNoun}s` : periodNoun;
	const expiry = getPromotionExpiryDate(
		productAndRatePlan,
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
		getFirstPaymentDate(productAndRatePlan),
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
	productAndRatePlan: ActiveProductAndRatePlanKey,
	amount: number,
	promotion: PromoWithCatalogInformation,
	contribution?: number,
): JSX.Element => {
	const { productKey } = productAndRatePlan;
	const { discount } = promotion;
	if (!discount) {
		const totalAmount =
			productKey === 'SupporterPlus' ? amount + (contribution ?? 0) : amount;
		return digitalMonthly(totalAmount);
	}
	const { discountedPrice, durationPeriods, periodName, expiry } =
		renewalTermDetail(productAndRatePlan, amount, discount);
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
	productAndRatePlan: ActiveProductAndRatePlanKey,
	fullPrice: number,
	promotion: PromoWithCatalogInformation,
): JSX.Element => {
	const { discount } = promotion;
	if (!discount) {
		return printMonthly(productAndRatePlan, fullPrice);
	}
	const {
		discountedPrice,
		durationPeriods,
		periodName,
		expiry,
		firstPaymentDate,
	} = renewalTermDetail(productAndRatePlan, fullPrice, discount);
	return (
		<>
			Subscription <strong>auto-renews monthly</strong>. Your first payment will
			be taken on {firstPaymentDate}. You'll pay{' '}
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
	productAndRatePlan: ActiveProductAndRatePlanKey,
	fullPrice: number,
	promotion: PromoWithCatalogInformation,
): JSX.Element => {
	const { discount } = promotion;
	if (!discount) {
		return printQuarterly(productAndRatePlan, fullPrice);
	}
	const {
		discountedPrice,
		periodName,
		durationPeriods,
		expiry,
		firstPaymentDate,
		discountMonthlyEquivalent,
		monthlyEquivalent,
	} = renewalTermDetail(productAndRatePlan, fullPrice, discount);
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
	productAndRatePlan: ActiveProductAndRatePlanKey,
	amount: number,
	promotion: PromoWithCatalogInformation,
	contribution?: number,
): JSX.Element => {
	const { productKey, ratePlanKey } = productAndRatePlan;
	const { discount } = promotion;
	if (!discount) {
		const totalAmount =
			productKey === 'SupporterPlus' ? amount + (contribution ?? 0) : amount;
		return digitalAnnual(totalAmount);
	}
	const { discountedPrice, periodName, durationPeriods, expiry } =
		renewalTermDetail(productAndRatePlan, amount, discount);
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
	productAndRatePlan: ActiveProductAndRatePlanKey,
	amount: number,
	promotion: PromoWithCatalogInformation,
	contribution?: number,
): JSX.Element => {
	const { productKey, ratePlanKey } = productAndRatePlan;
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
	} = renewalTermDetail(productAndRatePlan, amount, discount);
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
function getRenewalTerm(
	productAndRatePlan: ActiveProductAndRatePlanKey,
	fullPrice: number,
): JSX.Element | undefined {
	const { productKey, ratePlanKey } = productAndRatePlan;
	switch (productKey) {
		case 'Contribution':
			switch (ratePlanKey) {
				case 'Monthly':
					return contributionMonthly(productAndRatePlan);
				case 'Annual':
					return contributionAnnual(productAndRatePlan);
			}
		case 'GuardianAdLite':
			switch (ratePlanKey) {
				// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- only one active plan today, but keep the switch so new plans must be handled
				case 'Monthly':
					return digitalMonthly(fullPrice);
			}
		case 'SupporterPlus':
			switch (ratePlanKey) {
				case 'Monthly':
				case 'MonthlyTaxExclusive':
					return digitalMonthly(fullPrice);
				case 'Annual':
				case 'AnnualTaxExclusive':
					return digitalAnnual(fullPrice);
				case 'OneYearStudent':
					return undefined;
			}
		case 'DigitalSubscription':
			switch (ratePlanKey) {
				case 'Monthly':
				case 'MonthlyTaxExclusive':
					return digitalMonthly(fullPrice);
				case 'Annual':
				case 'AnnualTaxExclusive':
					return digitalAnnual(fullPrice);
			}
		case 'GuardianWeeklyDomestic':
			switch (ratePlanKey) {
				case 'MonthlyPlus':
					return printMonthly(productAndRatePlan, fullPrice);
				case 'QuarterlyPlus':
					return printQuarterly(productAndRatePlan, fullPrice);
				case 'AnnualPlus':
					return printAnnual(productAndRatePlan, fullPrice);
				case 'ThreeMonthGift':
				case 'OneYearGift':
					return undefined;
			}
		case 'GuardianWeeklyRestOfWorld':
			switch (ratePlanKey) {
				case 'MonthlyPlus':
					return printMonthly(productAndRatePlan, fullPrice);
				case 'QuarterlyPlus':
					return printQuarterly(productAndRatePlan, fullPrice);
				case 'AnnualPlus':
					return printAnnual(productAndRatePlan, fullPrice);
				case 'ThreeMonthGift':
				case 'OneYearGift':
					return undefined;
			}
		case 'HomeDelivery':
			switch (ratePlanKey) {
				case 'EverydayPlus':
				case 'SixdayPlus':
				case 'WeekendPlus':
				case 'SaturdayPlus':
					return printMonthly(productAndRatePlan, fullPrice);
				case 'Sunday':
					return undefined;
			}
		case 'NationalDelivery':
			switch (ratePlanKey) {
				case 'EverydayPlus':
				case 'SixdayPlus':
				case 'WeekendPlus':
					return printMonthly(productAndRatePlan, fullPrice);
			}
		case 'SubscriptionCard':
			switch (ratePlanKey) {
				case 'EverydayPlus':
				case 'SixdayPlus':
				case 'WeekendPlus':
				case 'SaturdayPlus':
					return printMonthly(productAndRatePlan, fullPrice);
				case 'Sunday':
					return undefined;
			}
		case 'OneTimeContribution':
		case 'Patron':
			return undefined;
	}
}

function getPromotionalRenewalTerm(
	productAndRatePlan: ActiveProductAndRatePlanKey,
	amount: number,
	promotion: PromoWithCatalogInformation,
	contribution?: number,
): JSX.Element | undefined {
	const { productKey, ratePlanKey } = productAndRatePlan;
	switch (productKey) {
		case 'SupporterPlus':
			switch (ratePlanKey) {
				case 'Monthly':
				case 'MonthlyTaxExclusive':
					return promotionDigitalMonthly(
						productAndRatePlan,
						amount,
						promotion,
						contribution,
					);
				case 'Annual':
				case 'AnnualTaxExclusive':
					return promotionDigitalAnnual(
						productAndRatePlan,
						amount,
						promotion,
						contribution,
					);
				case 'OneYearStudent':
					return undefined;
			}
		case 'DigitalSubscription':
			switch (ratePlanKey) {
				case 'Monthly':
				case 'MonthlyTaxExclusive':
					return promotionDigitalMonthly(
						productAndRatePlan,
						amount,
						promotion,
						contribution,
					);
				case 'Annual':
				case 'AnnualTaxExclusive':
					return promotionDigitalAnnual(
						productAndRatePlan,
						amount,
						promotion,
						contribution,
					);
			}
		case 'GuardianWeeklyDomestic':
			switch (ratePlanKey) {
				case 'MonthlyPlus':
					return promotionPrintMonthly(productAndRatePlan, amount, promotion);
				case 'QuarterlyPlus':
					return promotionPrintQuarterly(productAndRatePlan, amount, promotion);
				case 'AnnualPlus':
					return promotionPrintAnnual(
						productAndRatePlan,
						amount,
						promotion,
						contribution,
					);
				case 'ThreeMonthGift':
				case 'OneYearGift':
					return undefined;
			}
		case 'GuardianWeeklyRestOfWorld':
			switch (ratePlanKey) {
				case 'MonthlyPlus':
					return promotionPrintMonthly(productAndRatePlan, amount, promotion);
				case 'QuarterlyPlus':
					return promotionPrintQuarterly(productAndRatePlan, amount, promotion);
				case 'AnnualPlus':
					return promotionPrintAnnual(
						productAndRatePlan,
						amount,
						promotion,
						contribution,
					);
				case 'ThreeMonthGift':
				case 'OneYearGift':
					return undefined;
			}
		case 'HomeDelivery':
			switch (ratePlanKey) {
				case 'EverydayPlus':
				case 'SixdayPlus':
				case 'WeekendPlus':
				case 'SaturdayPlus':
					return promotionPrintMonthly(productAndRatePlan, amount, promotion);
				case 'Sunday':
					return undefined;
			}
		case 'NationalDelivery':
			switch (ratePlanKey) {
				case 'EverydayPlus':
				case 'SixdayPlus':
				case 'WeekendPlus':
					return promotionPrintMonthly(productAndRatePlan, amount, promotion);
			}
		case 'SubscriptionCard':
			switch (ratePlanKey) {
				case 'EverydayPlus':
				case 'SixdayPlus':
				case 'WeekendPlus':
				case 'SaturdayPlus':
					return promotionPrintMonthly(productAndRatePlan, amount, promotion);
				case 'Sunday':
					return undefined;
			}
		case 'GuardianAdLite':
		case 'Contribution':
		case 'OneTimeContribution':
		case 'Patron':
			return undefined;
	}
}

export function getRenewalTermPolicy(
	productAndRatePlan: ActiveProductAndRatePlanKey,
	amount: number,
	promotion?: PromoWithCatalogInformation,
	contribution?: number,
) {
	const isValidPromotion = promotion?.discount?.amount !== undefined;
	return isValidPromotion
		? getPromotionalRenewalTerm(
				productAndRatePlan,
				amount,
				promotion,
				contribution,
		  )
		: getRenewalTerm(
				productAndRatePlan,
				productAndRatePlan.productKey === 'SupporterPlus'
					? amount + (contribution ?? 0)
					: amount,
		  );
}
