const redacted = '[redacted]';

// Allowlists rather than denylists, so that any sensitive field added in future is redacted by default
const paymentFieldsKeysSafeToLog = new Set(['paymentType']);
const paymentMethodKeysSafeToLog = new Set([
	'Type',
	'PaymentGateway',
	'BankTransferType',
	'CreditCardType',
	'StripePaymentType',
]);

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const pickKeys = (value: unknown, keysSafeToLog: Set<string>): unknown => {
	if (value === null || value === undefined) {
		return value;
	}
	if (!isRecord(value)) {
		return redacted;
	}
	return Object.fromEntries(
		Object.entries(value).filter(
			([key, nestedValue]) =>
				keysSafeToLog.has(key) && typeof nestedValue === 'string',
		),
	);
};

export const stringifyWithSensitiveDataRedacted = (value: unknown) =>
	JSON.stringify(value, (key, nestedValue: unknown) => {
		switch (key) {
			case 'cmpConsentSnapshot':
				return redacted;
			case 'paymentFields':
				return pickKeys(nestedValue, paymentFieldsKeysSafeToLog);
			case 'paymentMethod':
				return pickKeys(nestedValue, paymentMethodKeysSafeToLog);
			default:
				return nestedValue;
		}
	});
