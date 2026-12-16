import { z } from 'zod';
import { BillingPeriod } from '@modules/product/billingPeriod';
import {
	Everyday,
	EverydayPlus,
	NewspaperArchive,
	NoProductOptions,
	PlusDigital,
	Saturday,
	SaturdayPlus,
	Sixday,
	SixdayPlus,
	Sunday,
	TaxExclusive,
	TaxInclusive,
	Weekend,
	WeekendPlus,
} from '@modules/product/productOptions';

export const billingPeriodSchema = z.nativeEnum(BillingPeriod);

export const recurringBillingPeriodSchema = z.union([
	z.literal(BillingPeriod.Annual),
	z.literal(BillingPeriod.Monthly),
	z.literal(BillingPeriod.Quarterly),
]);

export const productOptionsSchema = z.enum([
	NoProductOptions,
	Everyday,
	EverydayPlus,
	Sixday,
	SixdayPlus,
	Weekend,
	WeekendPlus,
	Saturday,
	SaturdayPlus,
	Sunday,
	NewspaperArchive,
	TaxInclusive,
	TaxExclusive,
	PlusDigital,
]);
