import { z } from 'zod';
import { salesforceContactRecordSchema } from '../services/salesforce';
import { paymentMethodSchema } from './paymentMethod';
import { baseStateSchema } from './stateSchemas';

export const createZuoraSubscriptionStateSchema = baseStateSchema.merge(
	z.object({
		paymentMethod: paymentMethodSchema,
		salesForceContact: salesforceContactRecordSchema,
	}),
);

export type CreateZuoraSubscriptionState = z.infer<
	typeof createZuoraSubscriptionStateSchema
>;
