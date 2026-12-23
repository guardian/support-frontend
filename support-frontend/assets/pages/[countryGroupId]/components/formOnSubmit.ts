import type { SupportRegionId } from '@modules/internationalisation/countryGroup';
import type { CurrencyCode } from '@modules/internationalisation/currency';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import type { ActiveProductAndRatePlanKey } from 'helpers/productCatalog';
import type { TaxRateConfig } from 'helpers/salesTax/getEstimatedSalesTaxConfig';
import { readCmpConsentSnapshot } from 'helpers/tracking/cmpConsentSnapshot';
import { formatMachineDate } from 'helpers/utilities/dateFormatting';
import type { Participations } from '../../../helpers/abTests/models';
import { appropriateErrorMessage } from '../../../helpers/forms/errorReasons';
import type {
	AppliedPromotion,
	RegularPaymentFields,
	RegularPaymentRequest,
} from '../../../helpers/forms/paymentIntegrations/readerRevenueApis';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from '../../../helpers/productCatalog';
import {
	getOphanIds,
	getReferrerAcquisitionData,
	getSupportAbTests,
} from '../../../helpers/tracking/acquisitions';
import type { UserType } from '../../../helpers/user/userType';
import { getFirstDeliveryDate } from '../checkout/helpers/firstDeliveryDate';
import type { FormPersonalFields } from '../checkout/helpers/formDataExtractors';
import {
	extractDeliverableAddressDataFromForm,
	extractGiftRecipientDataFromForm,
	extractNonDeliverableAddressDataFromForm,
	extractPersonalDataFromForm,
} from '../checkout/helpers/formDataExtractors';
import { buildProductInformation } from '../checkout/helpers/productInformation';
import {
	newOrderReference,
	setThankYouOrder,
} from '../checkout/helpers/sessionStorage';
import { stripeCreateCheckoutSession } from '../checkout/helpers/stripe';
import {
	deleteFormDetails,
	persistFormDetails,
} from '../checkout/helpers/stripeCheckoutSession';
import getConsentValue from '../helpers/getConsentValue';
import { createSubscription } from './createSubscription';
import type { PaymentMethod } from './paymentFields';
import { FormSubmissionError } from './paymentFields';
import { CONSENT_ID } from './SimilarProductsConsent';

function getFirstDeliveryDateInclGifts(
	productAndRatePlan: ActiveProductAndRatePlanKey,
	weeklyGiftDeliveryDate?: Date,
): string | null {
	const firstDelivery =
		weeklyGiftDeliveryDate ?? getFirstDeliveryDate(productAndRatePlan);
	return firstDelivery ? formatMachineDate(firstDelivery) : null;
}

export const submitForm = async ({
	supportRegionId,
	productKey,
	ratePlanKey,
	productAndRatePlan,
	formData,
	paymentMethod,
	paymentFields,
	currencyKey,
	amount,
	deliveryAgent,
	hasDeliveryAddress,
	abParticipations,
	promotion,
	contributionAmount,
	taxRateConfig,
	weeklyGiftDeliveryDate,
}: {
	supportRegionId: SupportRegionId;
	productKey: ActiveProductKey;
	ratePlanKey: ActiveRatePlanKey;
	productAndRatePlan: ActiveProductAndRatePlanKey;
	formData: FormData;
	paymentMethod: PaymentMethod;
	paymentFields: RegularPaymentFields;
	currencyKey: CurrencyCode;
	amount: number | undefined;
	deliveryAgent: number | undefined;
	hasDeliveryAddress: boolean;
	abParticipations: Participations;
	promotion: PromoWithCatalogInformation | undefined;
	contributionAmount: number | undefined;
	taxRateConfig: TaxRateConfig;
	weeklyGiftDeliveryDate?: Date;
}): Promise<string> => {
	const personalData = extractPersonalDataFromForm(formData);
	const giftRecipient = extractGiftRecipientDataFromForm(formData);
	const { billingAddress, deliveryAddress } = hasDeliveryAddress
		? extractDeliverableAddressDataFromForm(formData)
		: extractNonDeliverableAddressDataFromForm(formData);

	const ophanIds = getOphanIds();
	const referrerAcquisitionData = {
		...getReferrerAcquisitionData(),
		labels: ['generic-checkout'], // Shall we get rid of this now?
	};

	const firstDeliveryDate = getFirstDeliveryDateInclGifts(
		productAndRatePlan,
		weeklyGiftDeliveryDate,
	);

	const promoCode = promotion?.promoCode;
	const appliedPromotion =
		promoCode !== undefined
			? {
					promoCode,
					supportRegionId: supportRegionId,
			  }
			: undefined;
	const supportAbTests = getSupportAbTests(abParticipations);
	const deliveryInstructions = formData.get('deliveryInstructions') as string;
	const similarProductsConsent = getConsentValue(formData, CONSENT_ID);
	let redactedAccountNumber = '';
	if (paymentFields.paymentType === 'DirectDebit') {
		redactedAccountNumber = `******${paymentFields.accountNumber.slice(-2)}`;
	}

	const productInformation = buildProductInformation({
		amount,
		deliveryAgent,
		productKey: productKey,
		ratePlanKey: ratePlanKey,
		personalData: personalData,
		deliveryAddress: deliveryAddress,
		firstDeliveryDate: firstDeliveryDate ?? undefined,
		deliveryInstructions: deliveryInstructions,
		giftRecipient: giftRecipient,
	});

	const paymentRequest: RegularPaymentRequest = {
		...personalData,
		billingAddress,
		deliveryAddress,
		firstDeliveryDate,
		paymentFields,
		appliedPromotion,
		ophanIds,
		referrerAcquisitionData,
		currency: currencyKey,
		productInformation,
		supportAbTests,
		deliveryInstructions,
		debugInfo: '',
		similarProductsConsent,
		cmpConsentSnapshot: null,
		giftRecipient,
	};
	if (
		paymentFields.paymentType === 'StripeHostedCheckout' &&
		!paymentFields.checkoutSessionId
	) {
		const checkoutSession = await createStripeCheckoutSession({
			personalData,
			appliedPromotion,
			productKey,
			ratePlanKey,
			contributionAmount,
			paymentMethod,
			supportRegionId,
			paymentRequest,
		});

		persistFormDetails(checkoutSession.id, {
			personalData,
			addressFields: {
				billingAddress,
				deliveryAddress,
			},
			deliveryInstructions,
		});

		return checkoutSession.url;
	} else {
		const conversionPaymentRequest: RegularPaymentRequest = {
			...paymentRequest,
			cmpConsentSnapshot: await readCmpConsentSnapshot(),
		};
		const thankYouUrl = await processSubscription({
			personalData,
			appliedPromotion,
			productKey,
			ratePlanKey,
			contributionAmount,
			paymentMethod,
			supportRegionId,
			paymentRequest: conversionPaymentRequest,
			accountNumber: redactedAccountNumber,
			weeklyGiftDeliveryDate,
			taxRateConfig,
		});

		// If Stripe hosted checkout, delete previously persisted form details
		if (paymentFields.paymentType === 'StripeHostedCheckout') {
			deleteFormDetails();
		}

		return thankYouUrl;
	}
};

const createStripeCheckoutSession = async ({
	paymentRequest,
}: {
	personalData: FormPersonalFields;
	appliedPromotion?: AppliedPromotion;
	productKey: ActiveProductKey;
	ratePlanKey: ActiveRatePlanKey;
	contributionAmount: number | undefined;
	paymentMethod: PaymentMethod;
	supportRegionId: SupportRegionId;
	paymentRequest: RegularPaymentRequest;
}) => {
	const createCheckoutSessionResult = await stripeCreateCheckoutSession(
		paymentRequest,
	);
	return createCheckoutSessionResult;
};

const processSubscription = async ({
	personalData,
	appliedPromotion,
	productKey,
	ratePlanKey,
	contributionAmount,
	taxRateConfig,
	paymentMethod,
	supportRegionId,
	paymentRequest,
	accountNumber,
	weeklyGiftDeliveryDate,
}: {
	personalData: FormPersonalFields;
	appliedPromotion?: AppliedPromotion;
	productKey: ActiveProductKey;
	ratePlanKey: ActiveRatePlanKey;
	contributionAmount: number | undefined;
	taxRateConfig: TaxRateConfig;
	paymentMethod: PaymentMethod;
	supportRegionId: SupportRegionId;
	paymentRequest: RegularPaymentRequest;
	deliveryDate?: Date;
	accountNumber?: string;
	weeklyGiftDeliveryDate?: Date;
}) => {
	const createSubscriptionResult = await createSubscription(paymentRequest);

	if (
		createSubscriptionResult.status === 'success' ||
		createSubscriptionResult.status === 'pending'
	) {
		return buildThankYouPageUrl(
			productKey,
			ratePlanKey,
			appliedPromotion?.promoCode,
			createSubscriptionResult.userType,
			contributionAmount,
			taxRateConfig,
			personalData,
			paymentMethod,
			createSubscriptionResult.transactionId ?? undefined,
			createSubscriptionResult.status,
			createSubscriptionResult.trackingUri,
			supportRegionId,
			accountNumber,
			weeklyGiftDeliveryDate,
		);
	} else {
		console.error(
			'processPaymentResponse error:',
			createSubscriptionResult.failureReason,
		);
		throw new FormSubmissionError(
			'Sorry, something went wrong.',
			appropriateErrorMessage(
				createSubscriptionResult.failureReason ?? 'unknown',
			),
		);
	}
};

const buildThankYouPageUrl = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
	promoCode: string | undefined,
	userType: UserType | undefined,
	contributionAmount: number | undefined,
	taxRateConfig: TaxRateConfig,
	personalData: FormPersonalFields,
	paymentMethod: PaymentMethod,
	transactionId: string | undefined,
	status: 'success' | 'pending',
	trackingUri: string,
	supportRegionId: SupportRegionId,
	accountNumber?: string,
	weeklyGiftDeliveryDate?: Date,
) => {
	const checkoutReference = newOrderReference();
	const order = {
		checkoutReference,
		productKey,
		ratePlanKey,
		supportRegionId,
		firstName: personalData.firstName,
		email: personalData.email,
		accountNumber,
		paymentMethod,
		transactionId,
		status,
		trackingUri,
		deliveryDate: weeklyGiftDeliveryDate,
		taxConfig: taxRateConfig,
	};
	setThankYouOrder(order);
	const thankYouUrlSearchParams = new URLSearchParams();
	thankYouUrlSearchParams.set('checkoutReference', checkoutReference);
	thankYouUrlSearchParams.set('product', productKey);
	thankYouUrlSearchParams.set('ratePlan', ratePlanKey);
	promoCode && thankYouUrlSearchParams.set('promoCode', promoCode);
	userType && thankYouUrlSearchParams.set('userType', userType);
	contributionAmount &&
		thankYouUrlSearchParams.set('contribution', contributionAmount.toString());
	return `/${supportRegionId}/thank-you?${thankYouUrlSearchParams.toString()}`;
};
