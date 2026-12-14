import { productPurchaseSchema } from '@modules/product-catalog/productPurchaseSchema';
import { activeProductPurchaseSchema } from '../model/activeProduct';
import paperDirectDebit from './fixtures/createPaymentMethod/paperDirectDebit.json';

describe('activeProductPurchaseSchema', () => {
	const paperPurchase = paperDirectDebit.productInformation;

	test('accepts a purchasable newspaper product', () => {
		expect(activeProductPurchaseSchema.safeParse(paperPurchase).success).toBe(
			true,
		);
	});

	test('rejects NewspaperVoucher even though it is a valid catalog product', () => {
		const voucher = {
			...paperPurchase,
			product: 'NewspaperVoucher',
			ratePlan: 'Sunday',
		};
		expect(productPurchaseSchema.safeParse(voucher).success).toBe(true);
		expect(activeProductPurchaseSchema.safeParse(voucher).success).toBe(false);
	});
});
