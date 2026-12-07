import { ThemeProvider } from '@emotion/react';
import type { CountryCode } from '@modules/internationalisation/country';
import { SupportRegionId } from '@modules/internationalisation/countryGroup';
import { BillingPeriod } from '@modules/product/billingPeriod';
import { productAndRatePlanKeySchema } from '@modules/product-catalog/productCatalog';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import ObserverPageLayout from 'components/observer-layout/ObserverPageLayout';
import { observerThemeButton } from 'components/observer-layout/styles';
import type { Payment } from 'helpers/forms/checkouts';
import { getPaypalClientId } from 'helpers/forms/payPal';
import {
	getStripeKeyForCountry,
	getStripeKeyForProduct,
} from 'helpers/forms/stripe';
import { isObserverSubdomain } from 'helpers/globalsAndSwitches/observer';
import type { AppConfig } from 'helpers/globalsAndSwitches/window';
import { Country } from 'helpers/internationalisation/classes/country';
import { fromCountryGroupId } from 'helpers/internationalisation/currency';
import {
	type ActiveProductKey,
	type ActiveRatePlanKey,
	type ActiveRatePlanKeyFor,
	isActiveRatePlanKey,
	isProductKey,
	productCatalog,
} from 'helpers/productCatalog';
import { getAppliedPromotion } from 'helpers/productPrice/appliedPromotion';
import { toRegularBillingPeriod } from 'helpers/productPrice/billingPeriods';
import { getPromotionDiscountedPrice } from 'helpers/productPrice/promotionPricing';
import { getEstimatedSalesTaxConfig } from 'helpers/salesTax/getEstimatedSalesTaxConfig';
import * as cookie from 'helpers/storage/cookie';
import { getLowerProductBenefitThreshold } from 'helpers/supporterPlus/benefitsThreshold';
import { sendEventCheckoutValue } from 'helpers/tracking/quantumMetric';
import {
	getOriginAndForceSubdomain,
	getQueryParameter,
} from 'helpers/urls/url';
import { logException } from 'helpers/utilities/logger';
import { getWeeklyDeliveryDate } from 'pages/[countryGroupId]/checkout/helpers/deliveryDays';
import type { CheckoutNudgeSettings } from '../../helpers/abTests/checkoutNudgeAbTests';
import type { LandingPageVariant } from '../../helpers/globalsAndSwitches/landingPageSettings';
import { getSupportRegionIdConfig } from '../supportRegionConfig';
import { useStateWithCheckoutSession } from './checkout/hooks/useStateWithCheckoutSession';
import { useStripeHostedCheckoutSession } from './checkout/hooks/useStripeHostedCheckoutSession';
import CheckoutForm from './components/checkoutForm';
import CheckoutSummary from './components/checkoutSummary';
import GuardianPageLayout from './components/GuardianPageLayout';
import CurrentMaxRatesByCountry from './helpers/CurrentMaxRatesByCountry';
import { useDmccLayout } from './helpers/useDMCCLayout';
import { getStudentDiscount } from './student/helpers/discountDetails';

type Props = {
	supportRegionId: SupportRegionId;
	appConfig: AppConfig;
	landingPageSettings: LandingPageVariant;
	nudgeSettings?: CheckoutNudgeSettings;
};

const countryId: CountryCode = Country.detect();

type ActiveProductAndRatePlanKey = {
	[P in ActiveProductKey]: {
		productKey: P;
		ratePlanKey: ActiveRatePlanKeyFor<P>;
	};
}[ActiveProductKey];

/**
 * Validates that the product is active and that the rate plan is an active
 * rate plan of that product. The pairing is checked by the product catalog
 * library's schema, and active rate plans by the allowlist in productCatalog.
 */
export function parseProductAndRatePlanKey(
	productParam: string | null,
	ratePlanParam: string | null,
): ActiveProductAndRatePlanKey | undefined {
	const result = productAndRatePlanKeySchema.safeParse({
		productKey: productParam,
		productRatePlanKey: ratePlanParam,
	});
	if (
		!result.success ||
		!isProductKey(result.data.productKey) ||
		!isActiveRatePlanKey(result.data.productKey, result.data.productRatePlanKey)
	) {
		return undefined;
	}
	// The schema has validated the pairing, but TypeScript can't correlate the two fields
	return {
		productKey: result.data.productKey,
		ratePlanKey: result.data.productRatePlanKey,
	} as ActiveProductAndRatePlanKey;
}

// Valid according to the compiler
// export const validPair: ActiveProductAndRatePlanKey = {
// 	productKey: 'SupporterPlus',
// 	ratePlanKey: 'Monthly',
// };

// Invalid according to the compiler
// export const invalidPair: ActiveProductAndRatePlanKey = {
// 	productKey: 'GuardianAdLite',
// 	ratePlanKey: 'AnnualPlus',
// };

const getMessageForProductAndRatePlan = (
	p: ActiveProductAndRatePlanKey,
): string => {
	if (p.productKey != 'Contribution') {
		return 'some default copy';
	}

	switch (p.ratePlanKey) {
		case 'Annual':
			return 'An annual contribution';
		case 'Monthly':
			return 'A monthly contribution';
	}
};

const getMessageForProductAndRatePlanSeparately = (
	p: ActiveProductKey,
	r: ActiveRatePlanKey,
): string => {
	if (p != 'Contribution') {
		return 'some default copy';
	}

	switch (r) {
		case 'Annual':
			return 'An annual contribution';
		case 'Monthly':
			return 'A monthly contribution';
	}
};

export function Checkout({
	supportRegionId,
	appConfig,
	landingPageSettings,
	nudgeSettings,
}: Props) {
	const { currencyKey } = getSupportRegionIdConfig(supportRegionId);
	const urlSearchParams = new URLSearchParams(window.location.search);

	/** Get and validate product and ratePlan */
	const productFromQs = urlSearchParams.get('product');
	const ratePlanFromQs = urlSearchParams.get('ratePlan');
	const productAndRatePlan = parseProductAndRatePlanKey(
		productFromQs,
		ratePlanFromQs,
	);
	if (!productAndRatePlan) {
		const message = `Invalid product and rate plan supplied. Product: ${productFromQs}. Rate Plan: ${ratePlanFromQs} `;
		logException(message);
		throw new Error(message);
	}

	const { productKey, ratePlanKey } = productAndRatePlan;
	const product = productCatalog[productKey];
	const ratePlan = product?.ratePlans[ratePlanKey];
	if (!ratePlan) {
		const message = `Product or rate plan not found in catalog. Product: ${productKey}. Rate Plan: ${ratePlanKey} `;
		logException(message);
		throw new Error(message);
	}

	const message = getMessageForProductAndRatePlan(productAndRatePlan);
	console.log(message);

	const anotherMessage = getMessageForProductAndRatePlanSeparately(
		productAndRatePlan.productKey,
		productAndRatePlan.ratePlanKey,
	);
	console.log(anotherMessage);
	/**
	 * Get and validate the amount
	 *
	 * For products the amount is based on
	 * - the product price in the catalog
	 * - any promotions applied
	 * - any contributions made
	 */

	let payment: Payment;

	const contributionParam = urlSearchParams.get('contribution');
	const contributionAmount = contributionParam
		? parseInt(contributionParam, 10)
		: undefined;
	const billingPeriod =
		toRegularBillingPeriod(ratePlan.billingPeriod) ?? BillingPeriod.Annual;

	let promotion;
	if (productKey === 'Contribution') {
		// Use the amount from the url if provided, otherwise use the product catalog amount
		const amount =
			contributionAmount ?? (ratePlan.pricing[currencyKey] as number);

		payment = {
			contributionAmount: amount,
			originalAmount: amount,
			finalAmount: amount,
		};
	} else {
		const productPrice =
			currencyKey in ratePlan.pricing
				? ratePlan.pricing[currencyKey]
				: undefined;

		if (!productPrice) {
			logException('Price not found in product catalog');
			return <div>Price not found in product catalog</div>;
		}

		promotion = getAppliedPromotion(
			appConfig.promotions ?? [],
			productKey,
			ratePlanKey,
			getQueryParameter('promoCode'),
		);

		const price = promotion
			? getPromotionDiscountedPrice(promotion, productPrice, billingPeriod)
			: productPrice;
		/** SupporterPlus can have an additional contribution bolted onto the base price */
		const finalAmount =
			price + (productKey === 'SupporterPlus' ? contributionAmount ?? 0 : 0);

		payment = {
			originalAmount: productPrice,
			contributionAmount,
			finalAmount,
		};
	}

	const isTestUser = !!cookie.get('_test_username');
	const stripePublicKey =
		getStripeKeyForProduct('REGULAR', productKey, ratePlanKey, isTestUser) ??
		getStripeKeyForCountry('REGULAR', countryId, currencyKey, isTestUser);
	const stripePromise = loadStripe(stripePublicKey);

	const paypalClientId = getPaypalClientId(isTestUser);

	const { recurringPaymentMethods } = window.guardian.settings.switches;
	const regionalisedStripeExpressCheckoutSwitch =
		supportRegionId === SupportRegionId.UK
			? recurringPaymentMethods.stripeExpressCheckoutUK
			: recurringPaymentMethods.stripeExpressCheckout;
	const stripeExpressCheckoutSwitch =
		regionalisedStripeExpressCheckoutSwitch === 'On';

	let elementsOptions = {};
	let useStripeExpressCheckout = false;
	if (stripeExpressCheckoutSwitch) {
		/**
		 * Currently we're only using the stripe ExpressCheckoutElement (Google and Apple Pay) for some
		 * product types - those which don't need an address. This requires some extra configuration.
		 */
		if (
			productKey === 'Contribution' ||
			productKey === 'SupporterPlus' ||
			productKey === 'GuardianAdLite' ||
			productKey === 'DigitalSubscription'
		) {
			elementsOptions = {
				mode: 'subscription',
				/**
				 * Stripe amounts are in the "smallest currency unit"
				 * @see https://docs.stripe.com/api/charges/object
				 * @see https://docs.stripe.com/currencies#zero-decimal
				 */
				amount: payment.finalAmount * 100,
				currency: currencyKey.toLowerCase(),
				paymentMethodCreation: 'manual',
			} as const;
			useStripeExpressCheckout = true;
		}
	}

	/**
	 * We use the country ULRSearchParam to force a person into a country.
	 * Where this is currently used is in the addressFields when someone selects
	 * a country that doesn't correspond to the countryGroup a product is in.
	 */
	const forcedCountry = urlSearchParams.get('country') ?? undefined;

	useEffect(() => {
		/**
		 * Notify QM of checkout value
		 */
		sendEventCheckoutValue(
			payment.finalAmount,
			productKey,
			billingPeriod,
			currencyKey,
		);
	}, []);

	const checkoutSessionIdUrlParam = 'checkoutSessionId';
	const maybeCheckoutSessionId = urlSearchParams.get(checkoutSessionIdUrlParam);

	const [checkoutSession, clearCheckoutSession] =
		useStripeHostedCheckoutSession(maybeCheckoutSessionId);

	const [weeklyDeliveryDate, setWeeklyDeliveryDate] = useState<Date>(
		getWeeklyDeliveryDate(),
	);

	/**
	 * BillingState selector initialised to undefined to hide
	 * billingStateError message. formOnSubmit checks and converts to
	 * empty string to display billingStateError message.
	 */
	const [billingState, setBillingState] = useStateWithCheckoutSession<string>(
		checkoutSession?.formFields.addressFields.billingAddress.state,
		'',
	);

	/**
	 * Passed down because minimum product prices are unavailable in the paymentTsAndCs story
	 * and shared across summary and form checkout sub-components
	 */
	const { countryGroupId } = getSupportRegionIdConfig(supportRegionId);
	const thresholdAmount = getLowerProductBenefitThreshold(
		billingPeriod,
		fromCountryGroupId(countryGroupId),
		productKey,
		ratePlanKey,
	);

	/**
	 * Non-AU Students have ratePlanKey as OneYearStudent
	 * AU Students can have ratePlanKey as Monthly (institute with promoCode UTS_STUDENT)
	 * or OneYearStudent (Global)
	 */
	const isStudentBeans = ratePlanKey === 'OneYearStudent';
	const studentDiscount = getStudentDiscount(
		supportRegionId,
		ratePlanKey,
		productKey,
		isStudentBeans,
		promotion,
		true,
	);

	const PageLayout = isObserverSubdomain()
		? ObserverPageLayout
		: GuardianPageLayout;

	const theme = {
		...(isObserverSubdomain() && { observerThemeButton }),
	};

	const backButtonOrigin = getOriginAndForceSubdomain('support');
	const backButtonPathOverrideParam = 'backLocation';
	const backButtonPathOverride = urlSearchParams.get(
		backButtonPathOverrideParam,
	);

	const taxRateConfig = getEstimatedSalesTaxConfig(
		appConfig.productCatalog,
		appConfig.taxRates,
		productKey,
		ratePlanKey,
		billingState,
		supportRegionId,
	);

	const dmcc = useDmccLayout(productKey, ratePlanKey);

	return (
		<ThemeProvider theme={theme}>
			<Elements stripe={stripePromise} options={elementsOptions}>
				<PageLayout
					borderBox
					footerDisclaimer={
						<CurrentMaxRatesByCountry
							countryGroupId={countryGroupId}
							productKey={productKey}
						/>
					}
				>
					<CheckoutSummary
						supportRegionId={supportRegionId}
						appConfig={appConfig}
						productKey={productKey}
						ratePlanKey={ratePlanKey}
						promotion={promotion}
						payment={payment}
						countryId={countryId}
						forcedCountry={forcedCountry}
						landingPageSettings={landingPageSettings}
						weeklyDeliveryDate={weeklyDeliveryDate}
						thresholdAmount={thresholdAmount}
						studentDiscount={studentDiscount}
						nudgeSettings={nudgeSettings}
						backButtonOrigin={backButtonOrigin}
						backButtonPathOverride={backButtonPathOverride}
						taxRateConfig={taxRateConfig}
						dmcc={dmcc}
					/>

					<CheckoutForm
						supportRegionId={supportRegionId}
						appConfig={appConfig}
						stripePublicKey={stripePublicKey}
						isTestUser={isTestUser}
						productKey={productKey}
						ratePlanKey={ratePlanKey}
						promotion={promotion}
						payment={payment}
						useStripeExpressCheckout={useStripeExpressCheckout}
						countryId={countryId}
						landingPageSettings={landingPageSettings}
						checkoutSession={checkoutSession}
						clearCheckoutSession={clearCheckoutSession}
						weeklyDeliveryDate={weeklyDeliveryDate}
						setWeeklyDeliveryDate={setWeeklyDeliveryDate}
						thresholdAmount={thresholdAmount}
						studentDiscount={studentDiscount}
						paypalClientId={paypalClientId}
						billingState={billingState}
						setBillingState={setBillingState}
						taxRateConfig={taxRateConfig}
						dmcc={dmcc}
					/>
				</PageLayout>
			</Elements>
		</ThemeProvider>
	);
}
