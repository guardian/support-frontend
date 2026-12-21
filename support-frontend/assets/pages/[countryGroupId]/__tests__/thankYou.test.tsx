import { storage } from '@guardian/libs';
import { SupportRegionId } from '@modules/internationalisation/countryGroup';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import { render, waitFor } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import { useFeatureSwitches } from 'contexts/FeatureSwitchesContext';
import type * as ProductCatalogFixture from 'fixtures/productCatalogFixture';
import type { LandingPageVariant } from 'helpers/globalsAndSwitches/landingPageSettings';
import type { AppConfig } from 'helpers/globalsAndSwitches/window';
import type * as ProductCatalog from 'helpers/productCatalog';
import { activeRatePlanKeys, productCatalog } from 'helpers/productCatalog';
import { successfulContributionConversion } from 'helpers/tracking/googleTagManager';
import { trackMParticleConversion } from 'helpers/tracking/mparticleConversions';
import type * as MParticleConversions from 'helpers/tracking/mparticleConversions';
import {
	getGtmOrderIdResolver,
	getThankYouOrder,
	setThankYouOrder,
} from '../checkout/helpers/sessionStorage';
import OnboardingComponent from '../components/onboardingComponent';
import { ThankYouComponent } from '../components/thankYouComponent';
import { ThankYou } from '../thankYou';

jest.mock('@guardian/libs', () => ({
	storage: {
		session: {
			isAvailable: jest.fn(() => true),
			get: jest.fn(),
		},
	},
}));

jest.mock('contexts/FeatureSwitchesContext', () => ({
	useFeatureSwitches: jest.fn(),
}));

jest.mock('helpers/productCatalog', () => {
	const { productCatalogFixture } = jest.requireActual<
		typeof ProductCatalogFixture
	>('fixtures/productCatalogFixture');
	const supporterPlus = productCatalogFixture.SupporterPlus;
	if (!supporterPlus) {
		throw new Error('SupporterPlus is missing from the catalog fixture');
	}
	return {
		activeRatePlanKeys: jest.requireActual<typeof ProductCatalog>(
			'helpers/productCatalog',
		).activeRatePlanKeys,
		isActiveRatePlanKey: jest.requireActual<typeof ProductCatalog>(
			'helpers/productCatalog',
		).isActiveRatePlanKey,
		isProductKey: (productKey: string) => productKey in productCatalogFixture,
		productCatalog: {
			...productCatalogFixture,
			SupporterPlus: {
				...supporterPlus,
				ratePlans: {
					...supporterPlus.ratePlans,
					Monthly: {
						...supporterPlus.ratePlans.Monthly,
						pricing: { GBP: 20, USD: 15 },
					},
				},
			},
		},
	};
});

jest.mock('helpers/tracking/googleTagManager', () => ({
	successfulContributionConversion: jest.fn(),
}));

jest.mock('helpers/tracking/mparticleConversions', () => ({
	...jest.requireActual<typeof MParticleConversions>(
		'helpers/tracking/mparticleConversions',
	),
	trackMParticleConversion: jest.fn(),
}));

jest.mock('../checkout/helpers/sessionStorage', () => ({
	getThankYouOrder: jest.fn(),
	setThankYouOrder: jest.fn(),
	getGtmOrderIdResolver: jest.fn(),
}));

jest.mock('../components/onboardingComponent', () => ({
	__esModule: true,
	default: jest.fn(() => null),
}));

jest.mock('../components/thankYouComponent', () => ({
	ThankYouComponent: jest.fn(() => null),
}));

jest.mock('helpers/customHooks/analyticsProfileCache', () => ({
	AnalyticsProfileCacheProvider: ({ children }: { children: unknown }) =>
		children,
}));

const appConfig = {
	promotions: [],
	settings: {
		productsWithThankYouOnboarding: ['SupporterPlus'],
	},
} as unknown as AppConfig;

const landingPageSettings = {} as LandingPageVariant;
const webConfig = { apiKey: 'public-web-key', isDevelopmentMode: true };

// The active recurring plans for products served by this route.
// One-time contributions use the no-product URL.
const recurringProducts = [
	'Contribution',
	'DigitalSubscription',
	'GuardianAdLite',
	'GuardianWeeklyDomestic',
	'GuardianWeeklyRestOfWorld',
	'HomeDelivery',
	'NationalDelivery',
	'SubscriptionCard',
	'SupporterPlus',
] as const;
const catalogConversions = recurringProducts.flatMap((productType) => {
	const product = productCatalog[productType];
	if (!product) {
		throw new Error(`${productType} is missing from the catalog fixture`);
	}
	return activeRatePlanKeys[productType].map((ratePlan) => {
		const details = product.ratePlans[ratePlan];
		if (!details) {
			throw new Error(
				`${productType}/${ratePlan} is missing from the catalog fixture`,
			);
		}
		return {
			productType,
			ratePlan,
			value: productType === 'Contribution' ? 7 : details.pricing.GBP,
			billingPeriod:
				ratePlan === 'OneYearGift'
					? 'Annual'
					: ratePlan === 'ThreeMonthGift'
					? 'Quarterly'
					: details.billingPeriod === 'Annual'
					? 'Annual'
					: details.billingPeriod === 'Quarter'
					? 'Quarterly'
					: 'Monthly',
		};
	});
});

const successfulOrder = {
	checkoutReference: 'checkout-reference',
	productKey: 'SupporterPlus',
	ratePlanKey: 'Monthly',
	supportRegionId: SupportRegionId.UK,
	transactionId: 'server-transaction-123',
	firstName: 'Example Supporter',
	email: 'supporter@example.com',
	status: 'success',
	paymentMethod: 'Stripe',
} as NonNullable<ReturnType<typeof getThankYouOrder>>;

const renderThankYou = () =>
	render(
		<ThankYou
			supportRegionId={SupportRegionId.UK}
			appConfig={appConfig}
			landingPageSettings={landingPageSettings}
		/>,
	);

describe('ThankYou conversion tracking', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		jest
			.mocked(trackMParticleConversion)
			.mockImplementation((_config, _createPurchase, onRouteSelected) => {
				onRouteSelected('mparticle', 'mparticle-selected');
				return () => undefined;
			});
		window.history.replaceState(
			{},
			'',
			'/?checkoutReference=checkout-reference&product=SupporterPlus&ratePlan=Monthly',
		);
		Object.defineProperty(window, 'guardian', {
			configurable: true,
			value: { csrf: { token: 'csrf-token' } },
		});
		jest.mocked(storage.session.get).mockReturnValue(null);
		jest.mocked(getThankYouOrder).mockReturnValue(successfulOrder);
		jest.mocked(useFeatureSwitches).mockReturnValue({
			enableThankYouOnboarding: true,
		} as ReturnType<typeof useFeatureSwitches>);
	});

	it('emits the existing conversion values on the onboarding route', async () => {
		renderThankYou();

		await waitFor(() => {
			expect(successfulContributionConversion).toHaveBeenCalledTimes(1);
			expect(successfulContributionConversion).toHaveBeenCalledWith(
				20,
				'MONTHLY',
				'GBP',
				'Stripe',
				'SupporterPlus',
				'gtm',
				'server-transaction-123',
				'feature-switch-disabled',
			);
		});
		expect(jest.mocked(OnboardingComponent)).toHaveBeenCalledTimes(1);
		expect(jest.mocked(ThankYouComponent)).not.toHaveBeenCalled();
	});

	it('keeps the existing conversion values on the standard route', async () => {
		jest.mocked(useFeatureSwitches).mockReturnValue({
			enableThankYouOnboarding: false,
		} as ReturnType<typeof useFeatureSwitches>);

		renderThankYou();

		await waitFor(() => {
			expect(successfulContributionConversion).toHaveBeenCalledTimes(1);
			expect(successfulContributionConversion).toHaveBeenCalledWith(
				20,
				'MONTHLY',
				'GBP',
				'Stripe',
				'SupporterPlus',
				'gtm',
				'server-transaction-123',
				'feature-switch-disabled',
			);
		});
		expect(jest.mocked(ThankYouComponent)).toHaveBeenCalledTimes(1);
		expect(jest.mocked(OnboardingComponent)).not.toHaveBeenCalled();
	});

	it('does not emit a conversion when there is no stored order', async () => {
		jest.mocked(getThankYouOrder).mockReturnValue(undefined);
		jest.mocked(useFeatureSwitches).mockReturnValue({
			enableMParticleConversions: true,
		} as ReturnType<typeof useFeatureSwitches>);

		render(
			<ThankYou
				supportRegionId={SupportRegionId.UK}
				appConfig={{ ...appConfig, mParticleConversions: webConfig }}
				landingPageSettings={landingPageSettings}
			/>,
		);

		await waitFor(() => {
			expect(successfulContributionConversion).not.toHaveBeenCalled();
			expect(trackMParticleConversion).not.toHaveBeenCalled();
		});
	});

	it.each([true, false])(
		'does not emit a conversion for a pending order (onboarding: %s)',
		(onboarding) => {
			jest.mocked(getThankYouOrder).mockReturnValue({
				...successfulOrder,
				status: 'pending',
			});
			jest.mocked(useFeatureSwitches).mockReturnValue({
				enableThankYouOnboarding: onboarding,
				enableMParticleConversions: true,
			} as ReturnType<typeof useFeatureSwitches>);

			render(
				<ThankYou
					supportRegionId={SupportRegionId.UK}
					appConfig={{ ...appConfig, mParticleConversions: webConfig }}
					landingPageSettings={landingPageSettings}
				/>,
			);

			expect(successfulContributionConversion).not.toHaveBeenCalled();
			expect(trackMParticleConversion).not.toHaveBeenCalled();
		},
	);

	describe('continuing a pending subscription', () => {
		const trackingUri = '/support-workers/status?jobId=checkout-job';
		const pending = {
			...successfulOrder,
			status: 'pending' as const,
			transactionId: undefined,
			trackingUri,
		};
		const originalFetch = global.fetch;
		const fetchStatus = jest.fn<
			ReturnType<typeof fetch>,
			Parameters<typeof fetch>
		>();

		beforeEach(() => {
			jest.useFakeTimers();
			fetchStatus.mockReset();
			global.fetch = fetchStatus;
			jest.mocked(getThankYouOrder).mockReturnValue(pending);
		});

		afterEach(() => {
			global.fetch = originalFetch;
			jest.useRealTimers();
		});

		it.each([
			{ onboarding: true, native: true },
			{ onboarding: true, native: false },
			{ onboarding: false, native: true },
			{ onboarding: false, native: false },
		])(
			'sends one confirmed purchase (onboarding=$onboarding, native=$native)',
			async ({ onboarding, native }) => {
				fetchStatus
					.mockResolvedValueOnce(Response.json({ status: 'pending' }))
					.mockResolvedValueOnce(
						Response.json({ status: 'success', transactionId: 'A-S001' }),
					);
				jest.mocked(useFeatureSwitches).mockReturnValue({
					enableThankYouOnboarding: onboarding,
					enableMParticleConversions: native,
				} as ReturnType<typeof useFeatureSwitches>);
				render(
					<ThankYou
						supportRegionId={SupportRegionId.UK}
						appConfig={{ ...appConfig, mParticleConversions: webConfig }}
						landingPageSettings={landingPageSettings}
					/>,
				);
				await act(() => jest.advanceTimersByTimeAsync(0));
				expect(successfulContributionConversion).not.toHaveBeenCalled();
				await act(() => jest.advanceTimersByTimeAsync(7500));
				expect(setThankYouOrder).toHaveBeenCalledWith({
					...pending,
					status: 'success',
					transactionId: 'A-S001',
					trackingUri: undefined,
				});
				expect(
					jest.mocked(successfulContributionConversion).mock.calls,
				).toEqual([
					[
						20,
						'MONTHLY',
						'GBP',
						'Stripe',
						'SupporterPlus',
						native ? 'mparticle' : 'gtm',
						'A-S001',
						native ? 'mparticle-selected' : 'feature-switch-disabled',
					],
				]);
				const updatedOrder = {
					...pending,
					status: 'success',
					transactionId: 'A-S001',
					trackingUri: undefined,
				};
				if (onboarding) {
					expect(
						jest.mocked(OnboardingComponent).mock.lastCall?.[0].order,
					).toEqual(updatedOrder);
				} else {
					expect(
						jest.mocked(ThankYouComponent).mock.lastCall?.[0].order,
					).toEqual(updatedOrder);
				}
				expect(fetchStatus.mock.calls.map(([url]) => url)).toEqual([
					trackingUri,
					trackingUri,
				]);
			},
		);

		it('stops polling after a terminal failure', async () => {
			fetchStatus.mockResolvedValue(Response.json({ status: 'failure' }));
			renderThankYou();
			await act(() => jest.advanceTimersByTimeAsync(0));
			await act(() => jest.advanceTimersByTimeAsync(7500));
			expect(setThankYouOrder).toHaveBeenCalledWith({
				...pending,
				trackingUri: undefined,
			});
			expect(fetchStatus.mock.calls).toHaveLength(1);
			expect(successfulContributionConversion).not.toHaveBeenCalled();
			expect(trackMParticleConversion).not.toHaveBeenCalled();
		});

		it('stops polling when the deadline expires', async () => {
			fetchStatus.mockResolvedValue(Response.json({ status: 'pending' }));
			renderThankYou();
			await act(() => jest.advanceTimersByTimeAsync(120_000));
			const requests = fetchStatus.mock.calls.length;
			expect(requests).toBeGreaterThan(1);
			expect(fetchStatus.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
			await act(() => jest.advanceTimersByTimeAsync(60_000));
			expect(fetchStatus.mock.calls).toHaveLength(requests);
			expect(successfulContributionConversion).not.toHaveBeenCalled();
		});

		it('does not poll or track the stored receipt on a different checkout URL', () => {
			window.history.replaceState(
				{},
				'',
				'/?checkoutReference=old&product=SupporterPlus&ratePlan=Monthly',
			);
			renderThankYou();
			expect(fetchStatus.mock.calls).toHaveLength(0);
			expect(successfulContributionConversion).not.toHaveBeenCalled();
			expect(trackMParticleConversion).not.toHaveBeenCalled();
		});

		it('aborts on unmount and ignores a late successful response', async () => {
			let finish: ((response: Response) => void) | undefined;
			fetchStatus.mockReturnValue(
				new Promise((resolve) => {
					finish = resolve;
				}),
			);
			const { unmount } = renderThankYou();
			const signal = fetchStatus.mock.calls[0]?.[1]?.signal;
			expect(signal?.aborted).toBe(false);
			unmount();
			expect(signal?.aborted).toBe(true);
			finish?.(Response.json({ status: 'success', transactionId: 'late' }));
			await act(() => jest.advanceTimersByTimeAsync(0));
			expect(setThankYouOrder).not.toHaveBeenCalled();
			expect(successfulContributionConversion).not.toHaveBeenCalled();
			expect(trackMParticleConversion).not.toHaveBeenCalled();
		});
	});

	it.each(['PayPal', 'Stripe'] as const)(
		'tracks only the matching confirmed %s redirect',
		(paymentMethod) => {
			const pending = {
				...successfulOrder,
				status: 'pending' as const,
				transactionId: undefined,
				paymentMethod,
				paymentReference: 'attempt-b',
				finalAmount: 35,
			};
			jest.mocked(getThankYouOrder).mockReturnValue(pending);
			jest.mocked(useFeatureSwitches).mockReturnValue({
				enableMParticleConversions: true,
			} as ReturnType<typeof useFeatureSwitches>);
			for (const query of [
				'paymentStatus=success&paymentReference=attempt-a&transactionId=old',
				'paymentStatus=success&transactionId=old',
				'transactionId=old',
				'paymentStatus=success&paymentReference=attempt-b&transactionId=unverified',
			]) {
				window.history.replaceState({}, '', '/?' + query);
				renderThankYou().unmount();
				expect(successfulContributionConversion).not.toHaveBeenCalled();
				expect(trackMParticleConversion).not.toHaveBeenCalled();
			}
			window.history.replaceState(
				{},
				'',
				'/?paymentReference=attempt-b&transactionId=unverified',
			);
			render(
				<ThankYou
					supportRegionId={SupportRegionId.UK}
					appConfig={{
						...appConfig,
						mParticleConversions: webConfig,
						paymentConfirmation: {
							paymentReference: 'attempt-b',
							transactionId: 'confirmed-b',
						},
					}}
					landingPageSettings={landingPageSettings}
				/>,
			);
			expect(
				jest.mocked(trackMParticleConversion).mock.calls[0]?.[1](),
			).toMatchObject({
				orderId: 'confirmed-b',
				email: pending.email,
				value: 35,
				paymentMethod,
			});
		},
	);

	it('sends an ID-less confirmed purchase only to GTM with a deferred purchase ID', () => {
		const resolveId = jest.fn(() => 'legacy-order');
		jest.mocked(getGtmOrderIdResolver).mockReturnValue(resolveId);
		jest
			.mocked(getThankYouOrder)
			.mockReturnValue({ ...successfulOrder, transactionId: undefined });
		renderThankYou();
		expect(successfulContributionConversion).toHaveBeenCalledWith(
			20,
			'MONTHLY',
			'GBP',
			'Stripe',
			'SupporterPlus',
			'gtm',
			resolveId,
			'transaction-id-missing',
		);
		expect(resolveId).not.toHaveBeenCalled();
		expect(trackMParticleConversion).not.toHaveBeenCalled();
	});

	it('uses the GTM conversion route when mParticle consent is denied', () => {
		jest
			.mocked(trackMParticleConversion)
			.mockImplementationOnce((_config, _createPurchase, onRouteSelected) => {
				onRouteSelected('gtm', 'consent-requirements-not-met');
				return () => undefined;
			});
		jest.mocked(useFeatureSwitches).mockReturnValue({
			enableThankYouOnboarding: true,
			enableMParticleConversions: true,
		} as ReturnType<typeof useFeatureSwitches>);

		render(
			<ThankYou
				supportRegionId={SupportRegionId.UK}
				appConfig={{ ...appConfig, mParticleConversions: webConfig }}
				landingPageSettings={landingPageSettings}
			/>,
		);

		expect(successfulContributionConversion).toHaveBeenCalledWith(
			20,
			'MONTHLY',
			'GBP',
			'Stripe',
			'SupporterPlus',
			'gtm',
			'server-transaction-123',
			'consent-requirements-not-met',
		);
	});

	it.each([true, false])(
		'uses mParticle on the enabled route (onboarding: %s) and cancels on unmount',
		(onboarding) => {
			const cancel = jest.fn();
			jest
				.mocked(trackMParticleConversion)
				.mockImplementationOnce((_config, _createPurchase, onRouteSelected) => {
					onRouteSelected('mparticle', 'mparticle-selected');
					return cancel;
				});
			jest.mocked(useFeatureSwitches).mockReturnValue({
				enableThankYouOnboarding: onboarding,
				enableMParticleConversions: true,
			} as ReturnType<typeof useFeatureSwitches>);
			const config = { apiKey: 'public-web-key', isDevelopmentMode: true };
			const { unmount, rerender } = render(
				<ThankYou
					supportRegionId={SupportRegionId.UK}
					appConfig={{ ...appConfig, mParticleConversions: config }}
					landingPageSettings={landingPageSettings}
				/>,
			);
			expect(successfulContributionConversion).toHaveBeenCalledWith(
				20,
				'MONTHLY',
				'GBP',
				'Stripe',
				'SupporterPlus',
				'mparticle',
				'server-transaction-123',
				'mparticle-selected',
			);
			const conversionCall = jest.mocked(trackMParticleConversion).mock
				.calls[0];
			expect(conversionCall?.[0]).toBe(config);
			expect(conversionCall?.[1]?.()).toEqual({
				orderId: 'server-transaction-123',
				email: 'supporter@example.com',
				value: 20,
				currency: 'GBP',
				paymentMethod: 'Stripe',
				contributionType: 'MONTHLY',
				productType: 'SupporterPlus',
				ratePlan: 'Monthly',
				billingPeriod: 'Monthly',
			});
			expect(conversionCall?.[2]).toEqual(expect.any(Function));
			rerender(
				<ThankYou
					supportRegionId={SupportRegionId.UK}
					appConfig={{ ...appConfig, mParticleConversions: config }}
					landingPageSettings={landingPageSettings}
				/>,
			);
			expect(trackMParticleConversion).toHaveBeenCalledTimes(1);
			unmount();
			expect(cancel).toHaveBeenCalledTimes(1);
		},
	);

	it.each(catalogConversions)(
		'sends $productType/$ratePlan with its exact plan, billing period and amount',
		({ productType, ratePlan, value, billingPeriod }) => {
			jest.mocked(getThankYouOrder).mockReturnValue({
				...successfulOrder,
				productKey: productType,
				ratePlanKey: ratePlan,
			});
			window.history.replaceState(
				{},
				'',
				`/?checkoutReference=checkout-reference&product=${productType}&ratePlan=${ratePlan}&contribution=7`,
			);
			jest.mocked(useFeatureSwitches).mockReturnValue({
				enableMParticleConversions: true,
			} as ReturnType<typeof useFeatureSwitches>);
			render(
				<ThankYou
					supportRegionId={SupportRegionId.UK}
					appConfig={{ ...appConfig, mParticleConversions: webConfig }}
					landingPageSettings={landingPageSettings}
				/>,
			);
			expect(value).toBeGreaterThan(0);
			expect(trackMParticleConversion).toHaveBeenCalledTimes(1);
			const createPurchase = jest.mocked(trackMParticleConversion).mock
				.calls[0]?.[1];
			expect(createPurchase?.()).toEqual({
				orderId: 'server-transaction-123',
				email: 'supporter@example.com',
				value: productType === 'SupporterPlus' ? (value ?? 0) + 7 : value,
				currency: 'GBP',
				paymentMethod: 'Stripe',
				productType,
				ratePlan,
				billingPeriod,
				contributionType: billingPeriod.toUpperCase(),
			});
			expect(successfulContributionConversion).toHaveBeenCalledWith(
				productType === 'SupporterPlus' ? (value ?? 0) + 7 : value,
				billingPeriod === 'Annual' ? 'ANNUAL' : 'MONTHLY',
				'GBP',
				'Stripe',
				productType,
				'mparticle',
				'server-transaction-123',
				'mparticle-selected',
			);
		},
	);

	it('sends a one-time contribution without product or rate-plan query parameters', () => {
		window.history.replaceState(
			{},
			'',
			'/?checkoutReference=checkout-reference&contribution=7.5',
		);
		jest.mocked(getThankYouOrder).mockReturnValue({
			...successfulOrder,
			productKey: 'Contribution',
			ratePlanKey: 'OneTime',
			supportRegionId: SupportRegionId.EU,
		});
		jest.mocked(useFeatureSwitches).mockReturnValue({
			enableMParticleConversions: true,
		} as ReturnType<typeof useFeatureSwitches>);
		render(
			<ThankYou
				supportRegionId={SupportRegionId.EU}
				appConfig={{ ...appConfig, mParticleConversions: webConfig }}
				landingPageSettings={landingPageSettings}
			/>,
		);
		const createPurchase = jest.mocked(trackMParticleConversion).mock
			.calls[0]?.[1];
		expect(createPurchase?.()).toEqual({
			orderId: 'server-transaction-123',
			email: 'supporter@example.com',
			value: 7.5,
			currency: 'EUR',
			paymentMethod: 'Stripe',
			productType: 'Contribution',
			ratePlan: 'OneTime',
			billingPeriod: 'OneTime',
			contributionType: 'ONE_OFF',
		});
	});

	it('uses the discounted price plus an additional contribution and normalizes express payment', () => {
		window.history.replaceState(
			{},
			'',
			'/?checkoutReference=checkout-reference&product=SupporterPlus&ratePlan=Monthly&contribution=3&promoCode=THANK_YOU_TEST',
		);
		const promotion: PromoWithCatalogInformation = {
			promoCode: 'THANK_YOU_TEST',
			name: 'Checkout promotion',
			campaignCode: 'TEST_CAMPAIGN',
			startTimestamp: '2026-01-01T00:00:00.000Z',
			appliesTo: {
				productRatePlanIds: [],
				countries: ['US'],
				catalogRatePlans: [
					{ productKey: 'SupporterPlus', productRatePlanKey: 'Monthly' },
				],
			},
			discount: { amount: 60, durationMonths: 1 },
		};
		jest.mocked(getThankYouOrder).mockReturnValue({
			...successfulOrder,
			paymentMethod: 'StripeExpressCheckoutElement',
			supportRegionId: SupportRegionId.US,
		});
		jest.mocked(useFeatureSwitches).mockReturnValue({
			enableMParticleConversions: true,
		} as ReturnType<typeof useFeatureSwitches>);
		render(
			<ThankYou
				supportRegionId={SupportRegionId.US}
				appConfig={{
					...appConfig,
					mParticleConversions: webConfig,
					promotions: [promotion],
				}}
				landingPageSettings={landingPageSettings}
			/>,
		);
		const createPurchase = jest.mocked(trackMParticleConversion).mock
			.calls[0]?.[1];
		expect(createPurchase?.()).toEqual({
			orderId: 'server-transaction-123',
			email: 'supporter@example.com',
			value: 9,
			currency: 'USD',
			paymentMethod: 'Stripe',
			productType: 'SupporterPlus',
			ratePlan: 'Monthly',
			billingPeriod: 'Monthly',
			contributionType: 'MONTHLY',
		});
	});

	it('keeps GTM when the public key is present but the switch is off', () => {
		jest.mocked(useFeatureSwitches).mockReturnValue({
			enableMParticleConversions: false,
		} as ReturnType<typeof useFeatureSwitches>);
		render(
			<ThankYou
				supportRegionId={SupportRegionId.UK}
				appConfig={{ ...appConfig, mParticleConversions: webConfig }}
				landingPageSettings={landingPageSettings}
			/>,
		);
		expect(trackMParticleConversion).not.toHaveBeenCalled();
		expect(successfulContributionConversion).toHaveBeenCalledWith(
			20,
			'MONTHLY',
			'GBP',
			'Stripe',
			'SupporterPlus',
			'gtm',
			'server-transaction-123',
			'feature-switch-disabled',
		);
	});

	it('keeps GTM when the switch is enabled without a public key', () => {
		jest
			.mocked(useFeatureSwitches)
			.mockReturnValue({ enableMParticleConversions: true } as ReturnType<
				typeof useFeatureSwitches
			>);
		renderThankYou();
		expect(successfulContributionConversion).toHaveBeenCalledWith(
			20,
			'MONTHLY',
			'GBP',
			'Stripe',
			'SupporterPlus',
			'gtm',
			'server-transaction-123',
			'configuration-missing',
		);
		expect(trackMParticleConversion).not.toHaveBeenCalled();
	});
});
