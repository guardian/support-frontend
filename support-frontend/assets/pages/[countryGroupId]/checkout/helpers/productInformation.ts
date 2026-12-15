import { getIfDefined } from '@guardian/support-service-lambdas/modules/nullAndUndefined';
import {
	isDeliveryProduct,
	requiresDeliveryInstructions,
} from '@guardian/support-service-lambdas/modules/product-catalog/src/productCatalog';
import type { ProductPurchase } from '@guardian/support-service-lambdas/modules/product-catalog/src/productPurchaseSchema';
import { productPurchaseSchema } from '@guardian/support-service-lambdas/modules/product-catalog/src/productPurchaseSchema';
import type { GiftRecipientType } from '../../../../helpers/forms/paymentIntegrations/readerRevenueApis';
import type { FormAddress, FormPersonalFields } from './formDataExtractors';

export const buildProductInformation = ({
	amount,
	deliveryAgent,
	productKey,
	ratePlanKey,
	personalData,
	deliveryAddress,
	firstDeliveryDate,
	deliveryInstructions,
	giftRecipient,
}: {
	amount: number | undefined;
	deliveryAgent: number | undefined;
	productKey: string;
	ratePlanKey: string;
	personalData: FormPersonalFields;
	deliveryAddress: FormAddress | undefined;
	firstDeliveryDate: string | undefined;
	deliveryInstructions: string | undefined;
	giftRecipient: GiftRecipientType | undefined;
}): ProductPurchase => {
	let basicProductInformation: Record<string, unknown> = {
		product: productKey,
		ratePlan: ratePlanKey,
	};
	if (productKey === 'Contribution' || productKey === 'SupporterPlus') {
		return productPurchaseSchema.parse({
			...basicProductInformation,
			amount,
		});
	}

	if (isDeliveryProduct(productKey)) {
		const deliveryDate = new Date(
			getIfDefined(
				firstDeliveryDate,
				'Delivery products require a first delivery date',
			),
		);
		const address = getIfDefined(
			deliveryAddress,
			'Delivery products require a delivery address',
		);
		const recipient = giftRecipient ?? personalData;

		basicProductInformation = {
			...basicProductInformation,
			firstDeliveryDate: deliveryDate,
			deliveryContact: {
				firstName: recipient.firstName,
				lastName: recipient.lastName,
				workEmail: recipient.email,
				country: address.country,
				state: address.state,
				city: address.city,
				address1: address.lineOne,
				address2: address.lineTwo,
				postalCode: address.postCode,
			},
		};
	}
	if (requiresDeliveryInstructions(productKey)) {
		basicProductInformation = {
			...basicProductInformation,
			deliveryInstructions: getIfDefined(
				deliveryInstructions,
				'Delivery instructions are required for Newspaper products, pass a blank string if necessary',
			),
		};
	}
	if (productKey === 'NationalDelivery') {
		if (deliveryAgent === undefined) {
			throw new Error(
				'NationalDelivery requires a delivery agent, but it was not provided',
			);
		}
		basicProductInformation = {
			...basicProductInformation,
			deliveryAgent,
		};
	}

	return productPurchaseSchema.parse(basicProductInformation);
};
