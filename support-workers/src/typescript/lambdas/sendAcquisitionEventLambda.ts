import type { Dimension } from '@aws-sdk/client-cloudwatch';
import { putMetric } from '@modules/aws/cloudwatch';
import { getProductCatalogFromApi } from '@modules/product-catalog/api';
import type { ProductKey } from '@modules/product-catalog/productCatalog';
import { getProductFamily } from '@modules/product-catalog/productCatalog';
import { buildFromState } from '../acquisitionData/acquisitionDataRowBuilder';
import type { SendAcquisitionEventState } from '../model/sendAcquisitionEventState';
import type { Stage } from '../model/stage';
import { stageFromEnvironment } from '../model/stage';
import type { WrappedState } from '../model/stateSchemas';
import { AcquisitionEventBusService } from '../services/acquisitionEventBusService';
import { ServiceProvider } from '../services/config';
import { getRecurringBillingPeriod } from '../util/billingPeriod';
import { stringifyWithSensitiveDataRedacted } from '../util/logging';

const stage = stageFromEnvironment();
const productCatalogProvider = new ServiceProvider(stage, (stage) =>
	getProductCatalogFromApi(stage),
);
const acquisitionEventBusServiceServiceProvider = new ServiceProvider(
	stage,
	(stage) => {
		return Promise.resolve(new AcquisitionEventBusService(stage));
	},
);
// The CloudWatch alarms and dashboards in cdk/lib/support-workers.ts are keyed on the legacy product type names
export const legacyMetricProductType = (productKey: ProductKey): string => {
	const family = getProductFamily(productKey);
	switch (family) {
		case 'Newspaper':
			return 'Paper';
		case 'DigitalSubscription':
			return 'DigitalPack';
		default:
			return family;
	}
};

async function sendPaymentSuccessMetric(
	stage: Stage,
	state: SendAcquisitionEventState,
) {
	const metricNamespace = 'support-frontend';
	const qualifiedStage =
		stage + (state.sendThankYouEmailState.user.isTestUser ? '-TEST' : '');
	const dimensions: Dimension[] = [
		{ Name: 'PaymentProvider', Value: state.analyticsInfo.paymentProvider },
		{
			Name: 'ProductType',
			Value: legacyMetricProductType(
				state.sendThankYouEmailState.productInformation.product,
			),
		},
		{ Name: 'Stage', Value: qualifiedStage },
	];
	await putMetric('PaymentSuccess', stage, dimensions, metricNamespace);
}

export const handler = async (
	state: WrappedState<SendAcquisitionEventState>,
) => {
	console.info(`Input is ${stringifyWithSensitiveDataRedacted(state)}`);

	await sendPaymentSuccessMetric(stage, state.state);

	console.log('Sent payment success metric');
	const acquisitionEvent = buildFromState(
		state.state,
		getRecurringBillingPeriod(
			await productCatalogProvider.getServiceForUser(
				state.state.sendThankYouEmailState.user.isTestUser,
			),
			state.state.sendThankYouEmailState.productInformation,
		),
	);

	console.log(
		`Acquisition event built: ${stringifyWithSensitiveDataRedacted(
			acquisitionEvent,
		)}`,
	);

	const service =
		await acquisitionEventBusServiceServiceProvider.getServiceForUser(
			state.state.sendThankYouEmailState.user.isTestUser,
		);
	await service.sendEvent(acquisitionEvent);
	console.log('Acquisition event sent to EventBridge');
	return { success: true };
};
