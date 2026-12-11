import { currencyCodeSchema } from '@modules/internationalisation/schemas';
import { optionalDropNulls } from '@modules/schemaUtils';
import { z } from 'zod';
import { activeProductPurchaseSchema } from './activeProduct';
import { cmpConsentSnapshotSchema } from './cmpConsentSnapshot';
import { paymentMethodSchema } from './paymentMethod';
import { paymentScheduleSchema } from './paymentSchedule';
import {
	acquisitionDataSchema,
	analyticsInfoSchema,
	dateOrDateStringSchema,
	giftRecipientSchema,
	userSchema,
} from './stateSchemas';

export const sendThankYouEmailStateSchema = z.object({
	user: userSchema,
	currency: currencyCodeSchema,
	productInformation: activeProductPurchaseSchema,
	paymentMethod: paymentMethodSchema,
	paymentSchedule: paymentScheduleSchema,
	accountNumber: z.string(),
	subscriptionNumber: z.string(),
	similarProductsConsent: z.boolean().optional(),
	promoCode: z.string().optional(),
	firstDeliveryDate: optionalDropNulls(dateOrDateStringSchema),
	giftRecipient: optionalDropNulls(giftRecipientSchema),
});

export type SendThankYouEmailState = z.infer<
	typeof sendThankYouEmailStateSchema
>;

export const sendAcquisitionEventStateSchema = z.object({
	requestId: z.string(),
	sendThankYouEmailState: sendThankYouEmailStateSchema,
	analyticsInfo: analyticsInfoSchema,
	acquisitionData: optionalDropNulls(acquisitionDataSchema),
	cmpConsentSnapshot: optionalDropNulls(cmpConsentSnapshotSchema),
});

export type SendAcquisitionEventState = z.infer<
	typeof sendAcquisitionEventStateSchema
>;
