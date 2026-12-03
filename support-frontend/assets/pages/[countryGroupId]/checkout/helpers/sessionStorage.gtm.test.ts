import type * as SessionStorage from './sessionStorage';
import {
	clearThankYouOrder,
	getGtmOrderIdResolver,
	getThankYouOrder,
	setThankYouOrder,
} from './sessionStorage';

const order = {
	firstName: '',
	email: 'reader@example.com',
	paymentMethod: 'Stripe',
	status: 'success',
} as const;

afterEach(clearThankYouOrder);

it('restores a consented ID from the receipt after a reload', () => {
	setThankYouOrder(order);
	const resolve = getGtmOrderIdResolver(order);
	expect(getThankYouOrder()).toEqual(order);
	const id = resolve();
	expect(id).toMatch(/^[a-f0-9]{32}$/);
	const stored = getThankYouOrder();
	expect(stored).toEqual({ ...order, gtmOrderId: id });
	jest.isolateModules(() => {
		const reloaded =
			jest.requireActual<typeof SessionStorage>('./sessionStorage');
		expect(
			reloaded.getGtmOrderIdResolver(reloaded.getThankYouOrder() ?? order)(),
		).toBe(id);
	});
});

it('keeps queued conversions scoped to their original purchase', () => {
	setThankYouOrder(order);
	const earlier = getGtmOrderIdResolver(order);
	const remount = getGtmOrderIdResolver(order);
	setThankYouOrder(order);
	const later = getGtmOrderIdResolver(order);
	const firstId = earlier();
	expect(remount()).toBe(firstId);
	expect(getThankYouOrder()).toEqual(order);
	expect(later()).not.toBe(firstId);
	expect(getThankYouOrder()?.gtmOrderId).toBe(later());
});

it('reuses the GTM ID for a server-confirmed PayPal receipt without a transaction ID', () => {
	const receipt = {
		...order,
		status: 'pending' as const,
		paymentReference: 'pay_123',
	};
	setThankYouOrder(receipt);
	const confirmed = () => ({
		...(getThankYouOrder() ?? receipt),
		status: 'success' as const,
	});
	const id = getGtmOrderIdResolver(confirmed())();
	expect(getThankYouOrder()).toEqual({ ...receipt, gtmOrderId: id });
	jest.isolateModules(() => {
		const reloaded =
			jest.requireActual<typeof SessionStorage>('./sessionStorage');
		expect(reloaded.getGtmOrderIdResolver(confirmed())()).toBe(id);
	});
});
