import { ZuoraError } from '@modules/zuora/errors/zuoraError';
import { z } from 'zod';
import { asRetryError, parseInputState } from '../errors/errorHandler';
import { retryUnlimited } from '../errors/retryError';
import { activeProductPurchaseSchema } from '../model/activeProduct';
import { SalesforceError, salesforceErrorCodes } from '../services/salesforce';

describe('errorHandler', () => {
	test('should throw a retry unlimited error during readonly mode', () => {
		const errorMessage =
			'Failed Upsert of new Contact: Upsert failed. First exception on row 0; first error: INSERT_UPDATE_DELETE_NOT_ALLOWED_DURING_MAINTENANCE, Updates can’t be made during maintenance. Try again when maintenance is complete: []';
		const salesforceError: SalesforceError = new SalesforceError({
			errorCode: salesforceErrorCodes.readOnlyMaintenance,
			message: errorMessage,
		});
		const retryError = asRetryError(salesforceError);
		expect(retryError.name).toEqual('RetryUnlimited');
		expect(retryError.message).toEqual(errorMessage);
	});
	test('should throw a retry none error for transaction failed errors', () => {
		const errorMessage =
			'Transaction declined.402 - [card_error/card_declined/generic_decline] Your card was declined.';
		const error = new ZuoraError(
			errorMessage,
			{ status: 123, responseBody: '', responseHeaders: {} },
			[],
		);

		const retryError = asRetryError(error);
		expect(retryError.name).toEqual('RetryNone');
		expect(retryError.message).toEqual(errorMessage);
	});
	test('should throw a retry none error for generic errors', () => {
		const errorMessage = 'Something went wrong';
		const genericError = new SalesforceError({
			errorCode: 'UNKNOWN_ERROR',
			message: errorMessage,
		});
		const retryError = asRetryError(genericError);
		expect(retryError.name).toEqual('RetryNone');
		expect(retryError.message).toEqual(errorMessage);
	});
	test('does not retry input that fails schema validation', () => {
		const input = {
			state: {
				productInformation: {
					product: 'SupporterMembership',
					ratePlan: 'unknown',
				},
			},
			requestInfo: {
				testUser: false,
				failed: false,
				messages: [],
				accountExists: true,
			},
		};
		let thrown: unknown;
		try {
			parseInputState(
				z.object({ productInformation: activeProductPurchaseSchema }),
				input,
			);
		} catch (error) {
			thrown = error;
		}
		expect(thrown).toMatchObject({ name: 'RetryNone' });
	});
	test('keeps the retry type of an existing RetryError', () => {
		const error = retryUnlimited('try again');
		expect(asRetryError(error)).toBe(error);
	});
});
