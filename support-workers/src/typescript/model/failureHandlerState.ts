import { z } from 'zod';
import { activeProductPurchaseSchema } from './activeProduct';
import { analyticsInfoSchema, userSchema } from './stateSchemas';

export const failureHandlerStateSchema = z.object({
	user: userSchema,
	productInformation: activeProductPurchaseSchema,
	analyticsInfo: analyticsInfoSchema,
});

export type FailureHandlerState = z.infer<typeof failureHandlerStateSchema>;
