import { productPurchaseSchema } from '@modules/product-catalog/productPurchaseSchema';
import { z } from 'zod';
import { analyticsInfoSchema, userSchema } from './stateSchemas';

export const failureHandlerStateSchema = z.object({
	user: userSchema,
	// Checkout can reject a request before it has any product information
	productInformation: productPurchaseSchema.nullish(),
	analyticsInfo: analyticsInfoSchema,
});

export type FailureHandlerState = z.infer<typeof failureHandlerStateSchema>;
