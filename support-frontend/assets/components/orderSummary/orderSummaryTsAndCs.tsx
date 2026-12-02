import type { CountryGroupId } from '@modules/internationalisation/countryGroup';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import { productLegal } from 'helpers/legalCopy';
import {
	type ActiveProductKey,
	type ActiveRatePlanKey,
} from 'helpers/productCatalog';
import type { ActivePaperProductOptions } from 'helpers/productCatalogToProductOption';
import {
	getBillingPeriodNoun,
	ratePlanToBillingPeriod,
} from 'helpers/productPrice/billingPeriods';
import { formatUserDate } from 'helpers/utilities/dateConversions';
import { getProductFirstDeliveryDate } from 'pages/[countryGroupId]/checkout/helpers/deliveryDays';
import {
	isPaperPlusSub,
	isSundayOnlyNewspaperSub,
} from 'pages/[countryGroupId]/helpers/isSundayOnlyNewspaperSub';
import { useDmccLayout } from 'pages/[countryGroupId]/helpers/useDMCCLayout';
import {
	isGuardianWeeklyGiftProduct,
	isGuardianWeeklyProduct,
} from 'pages/supporter-plus-thank-you/components/thankYouHeader/utils/productMatchers';

export interface OrderSummaryTsAndCsProps {
	productKey: ActiveProductKey;
	ratePlanKey: ActiveRatePlanKey;
	countryGroupId: CountryGroupId;
	ratePlanDescription?: string;
	promotion?: PromoWithCatalogInformation;
	thresholdAmount?: number;
	deliveryDate?: Date;
}
export function OrderSummaryTsAndCs({
	productKey,
	ratePlanKey,
	countryGroupId,
	promotion,
	ratePlanDescription,
	thresholdAmount = 0,
	deliveryDate,
}: OrderSummaryTsAndCsProps): JSX.Element {
	const { isPrintDmcc } = useDmccLayout(productKey, ratePlanKey);
	const billingPeriod = ratePlanToBillingPeriod(ratePlanKey);
	const periodNoun = getBillingPeriodNoun(billingPeriod);
	// Display for AUS Students who are on a subscription basis
	const isStudentOneYearRatePlan = ratePlanKey === 'OneYearStudent';
	const isPaperPlus = isPaperPlusSub(productKey, ratePlanKey);
	const isPaperSundayOrPlus =
		isPaperPlus || isSundayOnlyNewspaperSub(productKey, ratePlanKey);
	const promoMessage = productLegal(
		countryGroupId,
		billingPeriod,
		'/',
		thresholdAmount,
		promotion,
	); // promoMessage expected to be a string like: "£10.49/month for the first 6 months, then £20.99/month"
	const deliveryStart =
		deliveryDate ??
		getProductFirstDeliveryDate(
			productKey,
			ratePlanKey as ActivePaperProductOptions,
		);
	const deliveryStartDate = deliveryStart ? formatUserDate(deliveryStart) : '';
	const rateDescriptor = ratePlanDescription ?? ratePlanKey;

	const supporterPlusTsAndCs = (
		<>
			{promotion && (
				<p>
					You’ll pay {promoMessage} afterwards unless you cancel. Offer only
					available to new subscribers who do not have an existing subscription
					with the Guardian.
				</p>
			)}
			{productKey === 'SupporterPlus' && (
				<>
					{isStudentOneYearRatePlan ? (
						<p>
							If you cancel within the first 14 days, you will receive a full
							refund.
						</p>
					) : (
						<>
							<p>Auto renews every {periodNoun} until you cancel.</p>
							<p>
								Cancel or change your support anytime. If you cancel within the
								first 14 days, you will receive a full refund.
							</p>
						</>
					)}
				</>
			)}
			{isGuardianWeeklyProduct(productKey) && (
				<>
					<p>
						{isGuardianWeeklyGiftProduct(productKey, ratePlanKey) ? (
							<>
								Your Guardian Weekly gift subscription will start on{' '}
								{deliveryStartDate}. The recipient should receive their first
								magazine 1 - 7 days after this issue date, depending on national
								post services.
							</>
						) : (
							<>
								Auto renews every {periodNoun}. Cancel anytime. If you cancel
								within the first 14 days, via Customer Service, you will receive
								a full refund.
							</>
						)}
					</p>
				</>
			)}
		</>
	);
	const defaultOrderSummaryTsAndCs = (
		<>
			{promotion && <p>You’ll pay {promoMessage}.</p>}
			<p>Auto renews every {periodNoun} until you cancel.</p>
			<p>
				{['Contribution', 'OneTimeContribution'].includes(productKey)
					? 'Cancel or change your support anytime.'
					: 'Cancel anytime.'}
			</p>
		</>
	);
	const paperSundayOrPlusCopy: Partial<Record<ActiveProductKey, JSX.Element>> =
		{
			HomeDelivery: (
				<p>
					You will receive your first newspaper delivery on {deliveryStartDate}{' '}
					as part of your {rateDescriptor} subscription.
				</p>
			),
			SubscriptionCard:
				isPrintDmcc && ratePlanKey === 'Sunday' ? (
					<p>
						Your physical subscription card will be delivered to your door by{' '}
						{deliveryStartDate}. Use it to collect your newspaper in store each
						Sunday, starting {deliveryStartDate}.
					</p>
				) : (
					<p>
						Your physical subscription card will be delivered to your door by{' '}
						{deliveryStartDate}, for you to collect in store the first newspaper
						edition you are entitled to in your {rateDescriptor} subscription.
					</p>
				),
		};

	const paperPlusTsAndCs = (
		<>
			{!isPrintDmcc && (
				<>
					{promotion && <p>You’ll pay {promoMessage}.</p>}
					<p>
						Auto renews every {periodNoun} until you cancel. Cancel anytime.
					</p>
				</>
			)}

			{isPaperSundayOrPlus && (
				<>
					{paperSundayOrPlusCopy[productKey]}
					{isPaperPlus && <p>Your digital benefits will start today.</p>}
				</>
			)}
		</>
	);

	const orderSummaryTsAndCs: Partial<Record<ActiveProductKey, JSX.Element>> = {
		SupporterPlus: supporterPlusTsAndCs,
		GuardianWeeklyDomestic: supporterPlusTsAndCs,
		GuardianWeeklyRestOfWorld: supporterPlusTsAndCs,
		SubscriptionCard: paperPlusTsAndCs,
		HomeDelivery: paperPlusTsAndCs,
	};
	return orderSummaryTsAndCs[productKey] ?? defaultOrderSummaryTsAndCs;
}
