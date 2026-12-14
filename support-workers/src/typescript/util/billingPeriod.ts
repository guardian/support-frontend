import type { RecurringBillingPeriod } from '@modules/product/billingPeriod';
import { BillingPeriod } from '@modules/product/billingPeriod';
import type { ProductCatalog } from '@modules/product-catalog/productCatalog';
import type { ProductPurchase } from '@modules/product-catalog/productPurchaseSchema';
import { getProductRatePlan } from '@modules/zuora/createSubscription/getProductRatePlan';

export function getRecurringBillingPeriod(
	productCatalog: ProductCatalog,
	productPurchase: ProductPurchase,
): RecurringBillingPeriod {
	const ratePlan = getProductRatePlan(productCatalog, productPurchase);
	const billingPeriod =
		'billingPeriod' in ratePlan ? ratePlan.billingPeriod : undefined;
	switch (billingPeriod) {
		case 'Month':
			return BillingPeriod.Monthly;
		case 'Quarter':
			return BillingPeriod.Quarterly;
		case 'Annual':
			return BillingPeriod.Annual;
		case undefined:
			throw new Error(
				`No recurring billing period for ${productPurchase.product} ${productPurchase.ratePlan}`,
			);
		default: {
			// Adding a new catalog billing period fails to compile here
			const unhandled: never = billingPeriod;
			throw new Error(
				`Unsupported billing period ${String(unhandled)} for ${
					productPurchase.product
				} ${productPurchase.ratePlan}`,
			);
		}
	}
}
