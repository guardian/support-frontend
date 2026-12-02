import type { CurrencyCode } from '@modules/internationalisation/currency';
import type { PaymentIntentResult, PaymentMethod } from '@stripe/stripe-js';
import { z } from 'zod';
import { fetchJson, requestOptions } from 'helpers/async/fetch';
import { logPromise } from 'helpers/async/promise';
import type { ErrorReason } from 'helpers/forms/errorReasons';
import { isErrorReason } from 'helpers/forms/errorReasons';
import * as cookie from 'helpers/storage/cookie';
import type { PaymentAPIAcquisitionData } from 'helpers/tracking/acquisitions';
import { trackComponentClick } from 'helpers/tracking/behaviour';
import { addQueryParamsToURL } from 'helpers/urls/url';
import { userTypeSchema } from 'helpers/user/userType';
import { logException } from 'helpers/utilities/logger';
import type {
	StripePaymentMethod,
	StripePaymentResult,
} from './readerRevenueApis';
import { PaymentSuccess } from './readerRevenueApis';

// ----- Types ----- //
type PaymentResult =
	| { type: 'stripe'; result: StripePaymentResult }
	| { type: 'paypal'; result: CreatePayPalPaymentResponse };

type UnexpectedError = {
	type: 'unexpectedError';
	error: string;
};

type PaymentApiError<E> = {
	type: 'error';
	error: E;
};

type PaymentApiSuccess<A> = {
	type: 'success';
	data: A;
};

type PaymentApiResponse<E, A> =
	| UnexpectedError
	| PaymentApiError<E>
	| PaymentApiSuccess<A>;

// Models a PayPal payment being successfully created.
// The user should be redirected to the approvalUrl so that they can authorize the payment.
// https://github.com/guardian/payment-api/blob/master/src/main/scala/model/paypal/PaypalPaymentSuccess.scala
type CreatePayPalPaymentSuccess = {
	approvalUrl: string;
	paymentId: string;
};

// Models a failure to create a PayPal payment.
// https://github.com/guardian/payment-api/blob/master/src/main/scala/model/paypal/PaypalApiError.scala
type PayPalApiError = {
	// For brevity, unneeded fields are omitted
	// responseCode: number | null,
	// errorName: number | null,
	message: string;
};

type CreatePayPalPaymentResponse = PaymentApiResponse<
	PayPalApiError,
	CreatePayPalPaymentSuccess
>;

// Data that should be posted to the payment API to create a Stripe charge.
// https://github.com/guardian/payment-api/blob/master/src/main/scala/model/stripe/StripeChargeData.scala#L82
// TODO: are we deprecating signed-in email?
type StripeChargeData = {
	paymentData: {
		currency: CurrencyCode;
		amount: number;
		email: string;
		stripePaymentMethod: StripePaymentMethod;
	};
	acquisitionData: PaymentAPIAcquisitionData;
	publicKey: string;
	recaptchaToken: string | null;
};

export type CreateStripePaymentIntentRequest = StripeChargeData & {
	paymentMethodId: string | PaymentMethod;
	similarProductsConsent?: boolean;
};

const getCardWalletType = (wallet: unknown): string | undefined => {
	if (typeof wallet !== 'object' || wallet === null || !('type' in wallet)) {
		return;
	}

	const walletType = (wallet as { type?: unknown }).type;
	return typeof walletType === 'string' ? walletType : undefined;
};

export const getStripePaymentMethod = (
	paymentMethod: PaymentMethod,
): StripePaymentMethod => {
	const paymentMethodType = paymentMethod.type.toLowerCase();
	if (paymentMethodType === 'paypal') {
		if (paymentMethod.paypal === undefined) {
			logException(
				'Stripe paymentMethod type is paypal but no paypal field exists',
			);
		}
		return 'StripePaypal';
	}

	const walletType = getCardWalletType(paymentMethod.card?.wallet);
	if (walletType === 'apple_pay') {
		return 'StripeApplePay';
	}
	if (walletType) {
		return 'StripePaymentRequestButton';
	}

	if (paymentMethodType !== 'card') {
		logException(`Unexpected Stripe paymentMethod type: ${paymentMethodType}`);
	}
	return 'StripeCheckout';
};

// Data that should be posted to the payment API to get a url for the PayPal UI
// where the user is redirected to so that they can authorize the payment.
// https://github.com/guardian/payment-api/blob/master/src/main/scala/model/paypal/PaypalPaymentData.scala#L74
type CreatePaypalPaymentData = {
	currency: CurrencyCode;
	amount: number;
	// Specifies the url that PayPal should make a GET request to, should the user authorize the payment.
	// Path of url should be /paypal/rest/return (see routes file)
	returnURL: string;
	// Specifies the url that PayPal should make a GET request to, should the user not authorize the payment.
	cancelURL: string;
};

type CreateIntentResponse = {
	type: string;
	data: { clientSecret: string; paymentIntentId?: string };
};

// ----- Functions ----- //
function unexpectedError(message: string): UnexpectedError {
	return {
		type: 'unexpectedError',
		error: message,
	};
}

function paymentApiEndpointWithMode(url: string) {
	if (cookie.get('_test_username')) {
		return addQueryParamsToURL(url, {
			mode: 'test',
		});
	}

	return url;
}

const errorResponseSchema = z.object({
	type: z.literal('error'),
	error: z.object({
		failureReason: z.string(),
	}),
});
const successResponseSchema = z.object({
	type: z.literal('success'),
	data: z.object({
		userType: userTypeSchema.nullish(),
		transactionId: z.string().nullish(),
	}),
});
const responseSchema = z.discriminatedUnion('type', [
	successResponseSchema,
	errorResponseSchema,
]);

function paymentResultFromObject(
	json: Record<string, unknown>,
): Promise<StripePaymentResult> {
	const response = responseSchema.parse(json);
	if (response.type === 'error') {
		const failureReason: ErrorReason = isErrorReason(
			response.error.failureReason,
		)
			? response.error.failureReason
			: 'unknown';

		return Promise.resolve({
			paymentStatus: 'failure',
			error: failureReason,
		});
	}

	return Promise.resolve({
		...PaymentSuccess,
		// The server may return null for userType, coalesce to undefined
		userType: response.data.userType ?? undefined,
		transactionId: response.data.transactionId ?? undefined,
	});
}

const postToPaymentApi = (
	data: Record<string, unknown>,
	path: string,
): Promise<Record<string, unknown>> =>
	fetchJson(
		paymentApiEndpointWithMode(`${window.guardian.paymentApiUrl}${path}`),
		requestOptions(data, 'omit', 'POST', null),
	);

// Sends a one-off payment request to the payment API and standardises the result
// https://github.com/guardian/payment-api/blob/master/src/main/resources/routes#L17
const handleOneOffExecution = (
	result: Promise<Record<string, unknown>>,
): Promise<StripePaymentResult> =>
	logPromise(result).then(paymentResultFromObject);

// Create a Stripe Payment Request, and if necessary perform 3DS auth and confirmation steps
const processStripePaymentIntentRequest = (
	data: CreateStripePaymentIntentRequest,
	handleStripe3DS: (clientSecret: string) => Promise<PaymentIntentResult>,
): Promise<PaymentResult> =>
	handleOneOffExecution(
		postToPaymentApi(data, '/contribute/one-off/stripe/create-payment').then(
			(createIntentResponse) => {
				const _createIntentResponse =
					createIntentResponse as CreateIntentResponse;
				if (_createIntentResponse.type === 'requiresaction') {
					// Do 3DS auth and then send back to payment-api for payment confirmation
					return handleStripe3DS(_createIntentResponse.data.clientSecret).then(
						(authResult: PaymentIntentResult) => {
							if (authResult.error) {
								trackComponentClick('stripe-3ds-failure');
								return {
									type: 'error',
									error: {
										failureReason: 'card_authentication_error',
									},
								};
							}

							trackComponentClick('stripe-3ds-success');
							return postToPaymentApi(
								{ ...data, paymentIntentId: authResult.paymentIntent.id },
								'/contribute/one-off/stripe/confirm-payment',
							);
						},
					);
				}

				// No 3DS auth required
				return _createIntentResponse;
			},
		),
	).then((result) => ({ type: 'stripe', result }));

// Create a Stripe Payment Intent Request for Paypal
const processStripePaymentIntentRequestForPaypal = (
	data: CreateStripePaymentIntentRequest,
	handleStripePaypal: (
		clientSecret: string,
		paymentIntentId?: string,
	) => Promise<PaymentIntentResult>,
): Promise<PaymentResult> =>
	handleOneOffExecution(
		postToPaymentApi(data, '/contribute/one-off/stripe/create-payment').then(
			async (createIntentResponse) => {
				const _createIntentResponse =
					createIntentResponse as CreateIntentResponse;
				if (_createIntentResponse.type === 'requiresconfirmation') {
					try {
						// Calling handleStripePaypal should trigger a redirect to Paypal confirmation page
						const { error } = await handleStripePaypal(
							_createIntentResponse.data.clientSecret,
							_createIntentResponse.data.paymentIntentId,
						);

						// If we reach here, the redirect didn't happen — which means it failed
						if (error) {
							logException(
								`Error confirming Paypal Stripe payment: ${error.message}`,
							);
						}
					} catch (error) {
						logException(
							`Error confirming Paypal Stripe payment: ${String(error)}`,
						);
					}
				}

				// If for any reason the redirect to Paypal confirmation page did not happen then we show an error to the user
				return {
					type: 'error',
					error: { failureReason: 'unknown' },
				};
			},
		),
	).then((result) => ({ type: 'stripe', result }));

// Object is expected to have structure:
// { type: "error", error: PayPalApiError }, or
// { type: "success", data: CreatePayPalPaymentSuccess }
function createPayPalPaymentResponseFromObject(
	res: Record<string, unknown>,
): CreatePayPalPaymentResponse {
	if (res.data) {
		const payPalPaymentSuccess = res.data as CreatePayPalPaymentSuccess;

		if (payPalPaymentSuccess.approvalUrl) {
			return {
				type: 'success',
				data: {
					approvalUrl: payPalPaymentSuccess.approvalUrl,
					paymentId: payPalPaymentSuccess.paymentId,
				},
			};
		}
	}

	if (res.error) {
		const payPalApiError = res.error as PayPalApiError;

		if (payPalApiError.message) {
			return {
				type: 'error',
				error: {
					message: payPalApiError.message,
				},
			};
		}
	}

	const err = `unable to deserialize response from payment API: ${JSON.stringify(
		res,
	)}`;
	logException(err);
	return unexpectedError(err);
}

async function postOneOffPayPalCreatePaymentRequest(
	data: CreatePaypalPaymentData,
): Promise<PaymentResult> {
	try {
		const res = await logPromise(
			fetchJson(
				paymentApiEndpointWithMode(window.guardian.paymentApiPayPalEndpoint),
				requestOptions(data, 'omit', 'POST', null),
			),
		);
		return {
			type: 'paypal',
			result: createPayPalPaymentResponseFromObject(res),
		};
	} catch (err) {
		return {
			type: 'paypal',
			result: unexpectedError(
				`error creating a PayPal payment: ${err as string}`,
			),
		};
	}
}

export {
	postOneOffPayPalCreatePaymentRequest,
	processStripePaymentIntentRequest,
	processStripePaymentIntentRequestForPaypal,
	type PaymentResult,
};
