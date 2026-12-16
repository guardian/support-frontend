import { storage } from '@guardian/libs';
import { SupportRegionId } from '@modules/internationalisation/countryGroup';
import { z } from 'zod';
import * as zm from 'zod/mini';
import { dateTimeSchema } from 'helpers/globalsAndSwitches/window';
import type { SourceKey } from 'helpers/landingPage/sourceConfig';
import { toSourceKey } from 'helpers/landingPage/sourceConfig';
import { toSafeReturnUrl } from 'helpers/landingPage/toSafeReturnUrl';
import { getSession, setSession } from 'helpers/storage/storage';

/**
 * The Guardian Ad-Lite Landing Page sets the returnLink in sessionStorage
 * And the thank-you page reads it.
 */
const returnAddressKey = 'returnAddress';
export const defaultReturnAddress = 'https://www.theguardian.com';
const ReturnAddressSchema = z.object({
	link: z.string(),
});
type ReturnAddressSchemaType = z.infer<typeof ReturnAddressSchema>;
export function setReturnAddress(link: ReturnAddressSchemaType) {
	storage.session.set(returnAddressKey, link);
}
export function getReturnAddress(): string {
	const parsedReturnAddress = ReturnAddressSchema.safeParse(
		storage.session.get(returnAddressKey),
	);
	if (!parsedReturnAddress.success) {
		return defaultReturnAddress;
	}
	return toSafeReturnUrl(parsedReturnAddress.data.link) ?? defaultReturnAddress;
}

/**
 * The landing page sets where the reader came from (?source=...&returnUrl=...)
 * and the thank-you page reads it. Values are validated on the way in and on
 * the way out.
 */
const sourceContextKey = 'sourceContext';
const SourceContextSchema = zm.object({
	source: zm.optional(zm.string()),
	returnUrl: zm.optional(zm.string()),
});
type SourceContext = { source?: SourceKey; returnUrl?: string };
export function setSourceContext(sourceContext: SourceContext) {
	setSession(sourceContextKey, sourceContext);
}
export function getSourceContext(): SourceContext | undefined {
	const saved = getSession(sourceContextKey, SourceContextSchema);
	if (!saved) {
		return undefined;
	}
	const source = toSourceKey(saved.source);
	const returnUrl = toSafeReturnUrl(saved.returnUrl);
	return source ?? returnUrl ? { source, returnUrl } : undefined;
}
export function clearSourceContext() {
	storage.session.remove(sourceContextKey);
}

/**
 * The checkout page sets the order in sessionStorage
 * And the thank-you page reads it.
 */
const orderKey = 'thankYouOrder';
const OrderSchema = z.object({
	checkoutReference: z.string().optional(),
	productKey: z.string().optional(),
	ratePlanKey: z.string().optional(),
	supportRegionId: z.enum(SupportRegionId).optional(),
	transactionId: z.string().optional(),
	gtmOrderId: z.string().optional(),
	paymentReference: z.string().optional(),
	trackingUri: z.string().optional(),
	firstName: z.string(),
	email: z.string(),
	paymentMethod: z.enum([
		'Stripe',
		'StripeExpressCheckoutElement',
		'StripeHostedCheckout',
		'PayPal',
		'PayPalCompletePayments',
		'DirectDebit',
		'None',
	]),
	status: z.enum(['success', 'pending']),
	finalAmount: z.number().optional(),
	deliveryDate: dateTimeSchema.optional(),
	accountNumber: z.string().optional(),
	taxConfig: z
		.union([
			z.object({
				type: z.literal('tax_exclusive'),
				rate: z.number(),
			}),
			z.object({
				type: z.literal('tax_inclusive'),
			}),
			z.object({
				type: z.literal('not_enough_information'),
			}),
		])
		.optional(),
});
type OrderSchemaType = z.infer<typeof OrderSchema>;
let currentPurchase: { gtmOrderId?: string } = {};

export function setThankYouOrder(order: OrderSchemaType) {
	storage.session.set(orderKey, order);
	currentPurchase = {};
}
export function clearThankYouOrder() {
	storage.session.remove(orderKey);
	currentPurchase = {};
}
export function getThankYouOrder(): OrderSchemaType | undefined {
	const parsedOrder = OrderSchema.safeParse(storage.session.get(orderKey));
	return parsedOrder.success ? parsedOrder.data : undefined;
}

export function newOrderReference(): string {
	return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
		byte.toString(16).padStart(2, '0'),
	).join('');
}

// GTM can grant consent after another checkout has replaced this receipt.
export function getGtmOrderIdResolver(order: OrderSchemaType): () => string {
	const purchase = currentPurchase;
	return () => {
		if (!purchase.gtmOrderId) {
			const stored =
				purchase === currentPurchase ? getThankYouOrder() : undefined;
			const matchesReceipt =
				stored &&
				(order.checkoutReference
					? stored.checkoutReference === order.checkoutReference
					: order.paymentReference
					? stored.paymentReference === order.paymentReference
					: JSON.stringify(stored) === JSON.stringify(order));
			purchase.gtmOrderId =
				(matchesReceipt ? stored.gtmOrderId : undefined) ??
				order.gtmOrderId ??
				newOrderReference();
			if (matchesReceipt && !stored.gtmOrderId) {
				storage.session.set(orderKey, {
					...stored,
					gtmOrderId: purchase.gtmOrderId,
				});
			}
		}
		return purchase.gtmOrderId;
	};
}
