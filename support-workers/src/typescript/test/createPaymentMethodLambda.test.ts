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
		it.each([
			['SubscriptionCard', 'Everyday', guardianDirectDebitGateway],
			['SubscriptionCard', 'Sunday', tortoiseMediaDirectDebitGateway],
			['SubscriptionCard', 'SundayPlus', guardianDirectDebitGateway],
			['HomeDelivery', 'Everyday', guardianDirectDebitGateway],
			['HomeDelivery', 'Sunday', tortoiseMediaDirectDebitGateway],
			['HomeDelivery', 'SundayPlus', guardianDirectDebitGateway],
		])(
			'routes %s %s to the expected gateway',
			async (product, ratePlan, expectedGateway) => {
				const payload: CreatePaymentMethodState =
					createPaymentMethodStateSchema.parse(createPaymentDirectDebitPaper);
				payload.productInformation = {
					...payload.productInformation,
					product,
					ratePlan,
					deliveryInstructions: '',
				} as typeof payload.productInformation;

				const result = await handler(wrapPayload(payload));

				expect(result.state.paymentMethod.PaymentGateway).toBe(expectedGateway);
			},
		);

		it.each([
			['Everyday', 'Sunday', guardianDirectDebitGateway],
			['Sunday', 'Everyday', tortoiseMediaDirectDebitGateway],
		])(
			'uses the catalog rate plan, not the legacy option (catalog %s, legacy %s)',
			async (catalogRatePlan, legacyOption, expectedGateway) => {
				const payload: CreatePaymentMethodState =
					createPaymentMethodStateSchema.parse(createPaymentDirectDebitPaper);
				payload.product = {
					...payload.product,
					productOptions: legacyOption,
				} as typeof payload.product;
				payload.productInformation = {
					...payload.productInformation,
					ratePlan: catalogRatePlan,
				} as typeof payload.productInformation;

				const result = await handler(wrapPayload(payload));

				expect(result.state.paymentMethod.PaymentGateway).toBe(expectedGateway);
			},
		);
	});
});
