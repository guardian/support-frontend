import { BillingPeriod } from '@modules/product/billingPeriod';
import type { ProductCatalog } from '@modules/product-catalog/productCatalog';
import type { ProductPurchase } from '@modules/product-catalog/productPurchaseSchema';
import { getRecurringBillingPeriod } from '../util/billingPeriod';

const catalog = {
	SupporterPlus: {
		ratePlans: {
			Monthly: { billingPeriod: 'Month' },
			Annual: { billingPeriod: 'Annual' },
		},
	},
	GuardianWeeklyDomestic: {
		ratePlans: {
			Quarterly: { billingPeriod: 'Quarter' },
			ThreeMonthGift: { billingPeriod: 'Quarter' },
		},
	},
	Contribution: {
		ratePlans: { OneTime: {} },
	},
} as unknown as ProductCatalog;

const purchase = (product: string, ratePlan: string) =>
	({ product, ratePlan } as unknown as ProductPurchase);

test.each([
	['SupporterPlus', 'Monthly', BillingPeriod.Monthly],
	['SupporterPlus', 'Annual', BillingPeriod.Annual],
	['GuardianWeeklyDomestic', 'Quarterly', BillingPeriod.Quarterly],
	['GuardianWeeklyDomestic', 'ThreeMonthGift', BillingPeriod.Quarterly],
])('maps %s %s to %s', (product, ratePlan, expected) => {
	expect(getRecurringBillingPeriod(catalog, purchase(product, ratePlan))).toBe(
		expected,
	);
});

test('throws when the rate plan has no recurring billing period', () => {
	expect(() =>
		getRecurringBillingPeriod(catalog, purchase('Contribution', 'OneTime')),
	).toThrow('No recurring billing period');
});
