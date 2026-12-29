// Kept separate from productCatalog.ts because the schema pulls zod and the
// library's catalog schema into every bundle that imports this module.
import { productAndRatePlanKeySchema } from '@modules/product-catalog/productCatalog';
import type {
	ActiveProductAndRatePlanKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import {
	getRatePlanForProductAndRatePlanKey,
	isActiveRatePlanKey,
	isProductKey,
} from 'helpers/productCatalog';
import { logException } from 'helpers/utilities/logger';

/**
 * Validates that the product is active and that the rate plan is an active
 * rate plan of that product. The pairing is checked by the product catalog
 * library's schema, and active rate plans by the allowlist in productCatalog.
 */
export function parseProductAndRatePlanKey(
	productParam: string | null,
	ratePlanParam: string | null,
): ActiveProductAndRatePlanKey | undefined {
	const result = productAndRatePlanKeySchema.safeParse({
		productKey: productParam,
		productRatePlanKey: ratePlanParam,
	});
	if (
		!result.success ||
		!isProductKey(result.data.productKey) ||
		!isActiveRatePlanKey(result.data.productKey, result.data.productRatePlanKey)
	) {
		return undefined;
	}
	// The schema has validated the pairing, but TypeScript can't correlate the two fields
	return {
		productKey: result.data.productKey,
		ratePlanKey: result.data.productRatePlanKey,
	} as ActiveProductAndRatePlanKey;
}

export function getProductAndRatePlanFromQuery(
	searchParams: URLSearchParams,
	defaultRatePlanKey?: ActiveRatePlanKey,
): {
	productAndRatePlan: ActiveProductAndRatePlanKey;
	ratePlan: NonNullable<ReturnType<typeof getRatePlanForProductAndRatePlanKey>>;
} {
	const productFromQs = searchParams.get('product');
	const ratePlanFromQs =
		searchParams.get('ratePlan') ?? defaultRatePlanKey ?? null;
	const productAndRatePlan = parseProductAndRatePlanKey(
		productFromQs,
		ratePlanFromQs,
	);
	if (!productAndRatePlan) {
		const message = `Invalid product and rate plan supplied. Product: ${productFromQs}. Rate Plan: ${ratePlanFromQs} `;
		logException(message);
		throw new Error(message);
	}
	const ratePlan = getRatePlanForProductAndRatePlanKey(productAndRatePlan);
	if (!ratePlan) {
		const { productKey, ratePlanKey } = productAndRatePlan;
		const message = `Product or rate plan not found in catalog. Product: ${productKey}. Rate Plan: ${ratePlanKey} `;
		logException(message);
		throw new Error(message);
	}
	return { productAndRatePlan, ratePlan };
}
