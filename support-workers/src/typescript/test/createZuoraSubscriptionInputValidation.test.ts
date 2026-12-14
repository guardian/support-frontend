import { createSubscription } from '@modules/zuora/createSubscription/createSubscription';
import { handler } from '../lambdas/createZuoraSubscriptionTSLambda';
import type { CreateZuoraSubscriptionState } from '../model/createZuoraSubscriptionState';
import type { WrappedState } from '../model/stateSchemas';
import paperJson from './fixtures/createZuoraSubscription/paperInput.json';

jest.mock('@modules/zuora/createSubscription/createSubscription');

test('rejects a retired product with RetryNone before anything is billed', async () => {
	const retiredProduct = {
		...paperJson.state.productSpecificState.productInformation,
		product: 'NewspaperVoucher',
		ratePlan: 'Sunday',
	};
	// Deliberately unparsed: the handler itself must validate its input
	const payload = {
		...paperJson,
		state: {
			...paperJson.state,
			productSpecificState: {
				...paperJson.state.productSpecificState,
				productInformation: retiredProduct,
			},
		},
	} as unknown as WrappedState<CreateZuoraSubscriptionState>;

	await expect(handler(payload)).rejects.toMatchObject({ name: 'RetryNone' });
	expect(createSubscription).not.toHaveBeenCalled();
});
