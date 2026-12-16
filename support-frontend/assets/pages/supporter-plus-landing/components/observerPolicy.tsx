import { GBPCountries } from '@modules/internationalisation/countryGroup';
import { BillingPeriod } from '@modules/product/billingPeriod';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import { manageAccountLink, observerLinks } from 'helpers/legal';
import { productLegal } from 'helpers/legalCopy';
import type { ActiveProductAndRatePlanKey } from 'helpers/productCatalog';
import { getPromotionExpiryDate } from 'helpers/productPrice/renewalTermPolicies';
import { textLink } from 'helpers/utilities/textLink';

const paymentDetail = (amount: number) => `You'll pay £${amount} a month`;
const promotionalPaymentDetail = (
	productAndRatePlan: ActiveProductAndRatePlanKey,
	amount: number,
	promotion: PromoWithCatalogInformation,
) => {
	const promoMessage = productLegal(
		GBPCountries,
		BillingPeriod.Monthly,
		'/',
		amount,
		promotion,
	);

	const endOfPromotionDate = getPromotionExpiryDate(
		productAndRatePlan,
		promotion.discount?.durationMonths ?? 0,
	);

	return `Pay ${promoMessage} from ${endOfPromotionDate}, unless you cancel`;
};

export function ObserverPolicy({
	productAndRatePlan,
	promotion,
	amount,
}: {
	productAndRatePlan: ActiveProductAndRatePlanKey;
	amount: number;
	promotion?: PromoWithCatalogInformation;
}): JSX.Element {
	const isValidPromotion = promotion?.discount?.amount !== undefined;
	const paymentDetails = isValidPromotion
		? promotionalPaymentDetail(productAndRatePlan, amount, promotion)
		: paymentDetail(amount);

	return (
		<>
			<p>
				Your Observer digital & print subscription renews automatically every
				month until you cancel. This is a rolling monthly contract.{' '}
				{paymentDetails}. There's no minimum term.
			</p>
			<p>
				We may increase the price in future. If we do, we'll email you at least
				30 days before it changes.
			</p>
			<p>
				You can cancel your subscription at any point in{' '}
				{textLink('your account', manageAccountLink)} or by calling +44 (0) 330
				333 6765. You don't need to give notice: your subscription ends at the
				end of the month you've paid for.
			</p>
			<p>
				We'll send you an email reminder every 6 months, and 7 days before your
				next payment.
			</p>
			<p>
				You can cancel for a full refund within 14 days of signing up or within
				14 days of your first newspaper, whichever is later. Follow{' '}
				{textLink('this link', observerLinks.TERMS)} to find out more about your
				cancellation rights.
			</p>
		</>
	);
}
