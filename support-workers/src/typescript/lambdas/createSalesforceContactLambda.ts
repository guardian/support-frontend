import { asRetryError } from '../errors/errorHandler';
import type { CreateZuoraSubscriptionState } from '../model/createZuoraSubscriptionState';
import { stageFromEnvironment } from '../model/stage';
import type {
	CreateSalesforceContactState,
	WrappedState,
} from '../model/stateSchemas';
import {
	createSalesforceContactStateSchema,
	wrapperSchemaForState,
} from '../model/stateSchemas';
import { ServiceProvider } from '../services/config';
import type { SalesforceContactRecord } from '../services/salesforce';
import { SalesforceService } from '../services/salesforce';
import { getSalesforceConfig } from '../services/salesforceClient';
import { stringifyWithCmpConsentRedacted } from '../util/logging';
import { replaceDatesWithZuoraFormat } from '../util/zuoraDateReplacer';

const stage = stageFromEnvironment();
const salesforceServiceProvider = new ServiceProvider(stage, async (stage) => {
	const config = await getSalesforceConfig(stage);
	return new SalesforceService(config);
});

export const handler = async (
	state: WrappedState<CreateSalesforceContactState>,
) => {
	try {
		console.info(`Input is ${stringifyWithCmpConsentRedacted(state)}`);
		const createSalesforceContactState = wrapperSchemaForState(
			createSalesforceContactStateSchema,
		).parse(state).state;
		const serviceForUser = await salesforceServiceProvider.getServiceForUser(
			state.state.user.isTestUser,
		);
		const contactRecords = await serviceForUser.createContactRecords(
			createSalesforceContactState.user,
			createSalesforceContactState.productInformation.product,
			createSalesforceContactState.giftRecipient,
		);
		return replaceDatesWithZuoraFormat({
			...state,
			state: createNextState(createSalesforceContactState, contactRecords),
		});
	} catch (error) {
		throw asRetryError(error);
	}
};

export const createNextState = (
	state: CreateSalesforceContactState,
	contactRecord: SalesforceContactRecord,
): CreateZuoraSubscriptionState => ({
	...state,
	salesForceContact: contactRecord,
});
