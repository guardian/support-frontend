import {
	getProductFamily,
	type ProductFamily,
	type ProductKey,
} from '@modules/product-catalog/productCatalog';
import {
	type ProductPurchase,
	productPurchaseSchema,
} from '@modules/product-catalog/productPurchaseSchema';

export const unsupportedProductMessage = 'Product is not currently purchasable';

// The catalog also contains products that can no longer be bought (e.g. memberships).
// Restricting to the active families lets exhaustive switches ignore the rest.
const activeProductFamilies = [
	'GuardianAdLite',
	'SupporterPlus',
	'TierThree',
	'DigitalSubscription',
	'Newspaper',
	'Patron',
	'GuardianWeekly',
	'Contribution',
] as const;

export type ActiveProductFamily = Extract<
	ProductFamily,
	(typeof activeProductFamilies)[number]
>;

// Retired products within otherwise active families
const retiredProductKeys = [
	'NewspaperVoucher',
	'GuardianWeeklyZoneA',
	'GuardianWeeklyZoneB',
	'GuardianWeeklyZoneC',
] as const satisfies readonly ProductKey[];

type RetiredProductKey = (typeof retiredProductKeys)[number];

export type ActiveProductKey = Exclude<
	{
		[K in ProductKey]: ReturnType<typeof getProductFamily<K>> extends infer F
			? [F] extends [ActiveProductFamily]
				? K
				: never
			: never;
	}[ProductKey],
	RetiredProductKey
>;

export type ActiveProductPurchase = Extract<
	ProductPurchase,
	{ product: ActiveProductKey }
>;

const isActiveProductPurchase = (
	purchase: ProductPurchase,
): purchase is ActiveProductPurchase =>
	(activeProductFamilies as readonly string[]).includes(
		getProductFamily(purchase.product),
	) && !(retiredProductKeys as readonly string[]).includes(purchase.product);

export const activeProductPurchaseSchema = productPurchaseSchema.refine(
	isActiveProductPurchase,
	{ message: 'Product is not currently purchasable' },
);
