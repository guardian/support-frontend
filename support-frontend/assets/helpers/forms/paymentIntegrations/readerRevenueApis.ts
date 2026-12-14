import type { ProductPurchase } from '@guardian/support-service-lambdas/modules/product-catalog/src/productPurchaseSchema';
import type { CountryCode } from '@modules/internationalisation/country';
import type { SupportRegionId } from '@modules/internationalisation/countryGroup';
import type { CurrencyCode } from '@modules/internationalisation/currency';
import type { StateCode } from '@modules/internationalisation/state';
import type { BillingPeriod } from '@modules/product/billingPeriod';
import type { FulfilmentOptions } from '@modules/product/fulfilmentOptions';
import type { ProductOptions } from '@modules/product/productOptions';
import type { PaymentMethod } from '@stripe/stripe-js';
import type { ErrorReason } from 'helpers/forms/errorReasons';
import type {
	DirectDebit,
	PayPal,
	PayPalCompletePayments,
	Stripe,
	StripeHostedCheckout,
} from 'helpers/forms/paymentMethods';
import type { ReaderType } from 'helpers/productPrice/readerType';
import type {
	DigitalPack,
	GuardianWeekly,
	Paper,
} from 'helpers/productPrice/subscriptions';
import type {
	AcquisitionABTest,
	OphanIds,
	ReferrerAcquisitionData,
} from 'helpers/tracking/acquisitions';
import type { Option } from 'helpers/types/option';
import type { Title } from 'helpers/user/details';
import type { UserType } from 'helpers/user/userType';

// ----- Types ----- //
export type StripePaymentMethod =
	| 'StripeCheckout'
	| 'StripeElements'
	// We use Stripe’s payment request button element
	// (https://stripe.com/docs/stripe-js/elements/payment-request-button) for
	// taking Apple Pay and Google Pay payments (and possibly a third wallet I’m
	// unaware of).
	// However, we still use these values to distinguish Apple Pay payments from
	// non-Apple Pay payments. Therefore `StripeApplePay` means ”Apple Pay, via
	// the payment request button”, and `StripePaymentRequestButton` means “any
	// non-Apple-Pay payment method (wallet) that uses the payment request
	// button”
	| 'StripeApplePay'
	| 'StripePaymentRequestButton'
	| 'StripePaypal';
type RegularContribution = {
	productType: 'Contribution';
	amount: number;
	currency: CurrencyCode;
	billingPeriod: BillingPeriod;
};
type SupporterPlus = {
	productType: 'SupporterPlus';
	amount: number;
	currency: CurrencyCode;
	billingPeriod: BillingPeriod;
};
type GuardianAdLite = {
	productType: 'GuardianAdLite';
	currency: CurrencyCode;
	billingPeriod: BillingPeriod;
};
type DigitalSubscription = {
	productType: typeof DigitalPack;
	currency: CurrencyCode;
	billingPeriod: BillingPeriod;
	readerType: ReaderType;
	amount?: number;
};
type PaperSubscription = {
	productType: typeof Paper;
	currency: CurrencyCode;
	billingPeriod: BillingPeriod;
	fulfilmentOptions: FulfilmentOptions;
	productOptions: ProductOptions;
	deliveryAgent?: number;
};
type GuardianWeeklySubscription = {
	productType: typeof GuardianWeekly;
	currency: CurrencyCode;
	billingPeriod: BillingPeriod;
	fulfilmentOptions: FulfilmentOptions;
};
type Patron = {
	productType: 'Patron';
	currency: CurrencyCode;
	billingPeriod: BillingPeriod;
};
type SubscriptionProductFields =
	| SupporterPlus
	| DigitalSubscription
	| PaperSubscription
	| GuardianWeeklySubscription
	| GuardianAdLite
	| Patron;
export type ProductFields = RegularContribution | SubscriptionProductFields;
type RegularPayPalPaymentFields = {
	paymentType: typeof PayPal;
	baid: string;
};
type RegularPayPalCompletePaymentsPaymentFields = {
	paymentType: typeof PayPalCompletePayments;
	paymentToken: string;
	email: string;
};
type RegularStripePaymentIntentFields = {
	paymentType: typeof Stripe;
	paymentMethod: string | PaymentMethod;
	// The ID of the Stripe Payment Method
	stripePaymentType: StripePaymentMethod; // The type of Stripe payment, e.g. Apple Pay
	stripePublicKey: string;
};
type RegularDirectDebitPaymentFields = {
	paymentType: typeof DirectDebit;
	accountHolderName: string;
	sortCode: string;
	accountNumber: string;
	recaptchaToken?: string;
};
type RegularStripeHostedCheckoutPaymentFields = {
	paymentType: typeof StripeHostedCheckout;
	checkoutSessionId?: string;
	stripePublicKey: string;
};
export type RegularPaymentFields =
	| RegularPayPalPaymentFields
	| RegularPayPalCompletePaymentsPaymentFields
	| RegularStripePaymentIntentFields
	| RegularDirectDebitPaymentFields
	| RegularStripeHostedCheckoutPaymentFields;
type RegularPaymentRequestAddress = {
	country: CountryCode;
	state?: StateCode | null;
	lineOne?: Option<string>;
	lineTwo?: Option<string>;
	postCode?: Option<string>;
	city?: Option<string>;
};
export type GiftRecipientType = {
	title?: Title;
	firstName: string;
	lastName: string;
	email?: string;
	message?: string;
	deliveryDate?: string;
};
export type AppliedPromotion = {
	promoCode: string;
	supportRegionId: SupportRegionId;
};

type CmpConsentMetadata = {
	capturedAt: string;
	consentManagerVersion: string;
	gpcSignal?: boolean;
};

export type CmpConsentSnapshot =
	| (CmpConsentMetadata & {
			framework: 'tcfv2';
			tcfv2: {
				gdprApplies: boolean | null;
				consents: Record<string, boolean>;
				vendorConsents: Record<string, boolean>;
				eventStatus: 'tcloaded' | 'cmpuishown' | 'useractioncomplete';
				addtlConsent: string;
				tcString: string;
			};
	  })
	| (CmpConsentMetadata & {
			framework: 'usnat';
			usnat: {
				doNotSell: boolean;
				signalStatus: 'ready' | 'not ready';
			};
	  })
	| (CmpConsentMetadata & {
			framework: 'aus';
			aus: {
				personalisedAdvertising: boolean;
				signalStatus: 'ready' | 'not ready';
			};
	  });

// The model that is sent to support-workers
export type RegularPaymentRequest = {
	title?: Title;
	firstName: string;
	lastName: string;
	billingAddress: RegularPaymentRequestAddress;
	deliveryAddress?: RegularPaymentRequestAddress;
	email: string;
	giftRecipient?: GiftRecipientType;
	product: ProductFields;
	currency: CurrencyCode;
	productInformation?: ProductPurchase;
	firstDeliveryDate: Option<string>;
	paymentFields: RegularPaymentFields;
	ophanIds: OphanIds;
	referrerAcquisitionData: ReferrerAcquisitionData;
	supportAbTests: AcquisitionABTest[];
	telephoneNumber?: string;
	appliedPromotion?: AppliedPromotion;
	deliveryInstructions?: string;
	csrUsername?: string;
	salesforceCaseId?: string;
	recaptchaToken?: string;
	debugInfo: string;
	similarProductsConsent?: boolean;
	cmpConsentSnapshot: CmpConsentSnapshot | null;
};

type Status = 'failure' | 'pending' | 'success';

// Represents the end state of the checkout process,
// standardised across payment methods & contribution types.
// The only method/type combination which will not make use of this PayPal one-off,
// because the end of that checkout happens on the backend after the user is redirected to our site.
export type StripePaymentResult = {
	paymentStatus: Status;
	subscriptionCreationPending?: true;
	error?: ErrorReason;
	userType?: UserType;
	transactionId?: string | null;
};

export type StatusResponse = {
	status: Status;
	trackingUri: string;
	failureReason?: ErrorReason;
	transactionId?: string | null;
};

// ----- Setup ----- //
const PaymentSuccess: StripePaymentResult = {
	paymentStatus: 'success',
};

export { PaymentSuccess };
