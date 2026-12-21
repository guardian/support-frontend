import { stringifyWithSensitiveDataRedacted } from '../util/logging';

test('redacts CMP consent snapshots from serialized worker logs', () => {
	const serialized = stringifyWithSensitiveDataRedacted({
		requestId: 'request-id',
		cmpConsentSnapshot: {
			framework: 'tcfv2',
			tcfv2: { tcString: 'raw-consent-string' },
		},
	});

	expect(serialized).toContain('request-id');
	expect(serialized).toContain('[redacted]');
	expect(serialized).not.toContain('raw-consent-string');
});

test('redacts payment details from serialized worker logs', () => {
	const serialized = stringifyWithSensitiveDataRedacted({
		state: {
			requestId: 'request-id',
			paymentFields: {
				paymentType: 'DirectDebit',
				accountHolderName: 'ACNAME',
				sortCode: '200000',
				accountNumber: '55779911',
				recaptchaToken: 'RECAPTCHA',
			},
			paymentMethod: {
				Type: 'BankTransfer',
				PaymentGateway: 'GoCardless',
				BankTransferType: 'DirectDebitUK',
				BankTransferAccountName: 'ACNAME',
				BankCode: '200000',
				BankTransferAccountNumber: '55779911',
			},
		},
	});

	['ACNAME', '200000', '55779911', 'RECAPTCHA'].forEach((sensitive) =>
		expect(serialized).not.toContain(sensitive),
	);
	expect(JSON.parse(serialized)).toEqual({
		state: {
			requestId: 'request-id',
			paymentFields: { paymentType: 'DirectDebit' },
			paymentMethod: {
				Type: 'BankTransfer',
				PaymentGateway: 'GoCardless',
				BankTransferType: 'DirectDebitUK',
			},
		},
	});
});

test('redacts Stripe and PayPal tokens from serialized worker logs', () => {
	const serialized = stringifyWithSensitiveDataRedacted([
		{
			paymentFields: {
				paymentType: 'Stripe',
				paymentMethod: 'pm_SECRET',
				stripePaymentType: 'StripeCheckout',
				stripePublicKey: 'pk_test',
			},
			paymentMethod: {
				Type: 'CreditCardReferenceTransaction',
				TokenId: 'pm_SECRET',
				SecondTokenId: 'cus_SECRET',
				CreditCardNumber: '4242',
			},
		},
		{
			paymentMethod: {
				Type: 'PayPalCompletePayments',
				PaypalPaymentToken: 'PAYPAL_TOKEN',
				PaypalEmail: 'paypal@example.com',
			},
		},
	]);

	[
		'pm_SECRET',
		'cus_SECRET',
		'4242',
		'PAYPAL_TOKEN',
		'paypal@example.com',
	].forEach((sensitive) => expect(serialized).not.toContain(sensitive));
	expect(serialized).toContain('"paymentType":"Stripe"');
	expect(serialized).toContain('"Type":"PayPalCompletePayments"');
});

test('redacts payment values which are not objects', () => {
	const stripePaymentFields = {
		paymentType: 'Stripe',
		paymentMethod: 'pm_SECRET',
		stripePaymentType: 'StripeCheckout',
		stripePublicKey: 'pk_test',
	};

	expect(
		JSON.parse(stringifyWithSensitiveDataRedacted(stripePaymentFields)),
	).toEqual({ ...stripePaymentFields, paymentMethod: '[redacted]' });
	expect(
		JSON.parse(
			stringifyWithSensitiveDataRedacted({
				paymentFields: ['DirectDebit', '55779911'],
				paymentMethod: null,
			}),
		),
	).toEqual({ paymentFields: '[redacted]', paymentMethod: null });
});
