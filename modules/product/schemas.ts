import { z } from 'zod';
import { BillingPeriod } from '@modules/product/billingPeriod';

export const billingPeriodSchema = z.nativeEnum(BillingPeriod);

export const recurringBillingPeriodSchema = z.union([
	z.literal(BillingPeriod.Annual),
	z.literal(BillingPeriod.Monthly),
	z.literal(BillingPeriod.Quarterly),
]);
