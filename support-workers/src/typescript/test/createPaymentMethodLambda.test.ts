import { handler } from '../lambdas/createPaymentMethodLambda';
import {
	guardianDirectDebitGateway,
	tortoiseMediaDirectDebitGateway,
} from '../model/paymentGateway';
import type { CreatePaymentMethodState } from '../model/stateSchemas';
import { createPaymentMethodStateSchema } from '../model/stateSchemas';
import createPaymentDirectDebitPaper from './fixtures/createPaymentMethod/paperDirectDebit.json';

const wrapPayload = (payload: CreatePaymentMethodState) => ({
	state: payload,
	requestInfo: {
		testUser: false,
		failed: false,
		messages: [],
		accountExists: true,
	},
});

describe('handler', () => {
	describe('Direct Debit', () => {
		it('uses the GoCardless payment gateway for a non-Sunday newspaper subscription', async () => {
			const payload: CreatePaymentMethodState =
				createPaymentMethodStateSchema.parse(createPaymentDirectDebitPaper);
			payload.productInformation = {
				...payload.productInformation,
				ratePlan: 'Everyday',
			} as typeof payload.productInformation;

			const result = await handler(wrapPayload(payload));

			expect(result.state.paymentMethod.PaymentGateway).toBe(
				guardianDirectDebitGateway,
			);
		});

		it('uses the Tortoise payment gateway for a Sunday newspaper subscription', async () => {
			const payload: CreatePaymentMethodState =
				createPaymentMethodStateSchema.parse(createPaymentDirectDebitPaper);
			payload.productInformation = {
				...payload.productInformation,
				ratePlan: 'Sunday',
			} as typeof payload.productInformation;

			const result = await handler(wrapPayload(payload));

			expect(result.state.paymentMethod.PaymentGateway).toBe(
				tortoiseMediaDirectDebitGateway,
			);
		});
	});
});
