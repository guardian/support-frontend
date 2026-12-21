import { storage } from '@guardian/libs';
import type { SupportRegionId } from '@modules/internationalisation/countryGroup';
import type { CurrencyCode } from '@modules/internationalisation/currency';
import { BillingPeriod } from '@modules/product/billingPeriod';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import { useEffect, useMemo, useState } from 'react';
import { useFeatureSwitches } from 'contexts/FeatureSwitchesContext';
import type { StatusResponse } from 'helpers/forms/paymentIntegrations/readerRevenueApis';
import type { AppConfig } from 'helpers/globalsAndSwitches/window';
import { parseProductAndRatePlanKey } from 'helpers/parseProductAndRatePlanKey';
import {
	type ActiveProductKey,
	type ActiveRatePlanKey,
	isProductKey,
	productCatalog,
} from 'helpers/productCatalog';
import { getAppliedPromotion } from 'helpers/productPrice/appliedPromotion';
import {
	billingPeriodToContributionType,
	ratePlanToBillingPeriod,
	toRegularBillingPeriod,
} from 'helpers/productPrice/billingPeriods';
import { getPromotionDiscountedPrice } from 'helpers/productPrice/promotionPricing';
import {
	type ConversionRouteReason,
	successfulContributionConversion,
} from 'helpers/tracking/googleTagManager';
import {
	canUseMParticleConversions,
	trackMParticleConversion,
} from 'helpers/tracking/mparticleConversions';
import { getQueryParameter } from 'helpers/urls/url';
import type { UserType } from 'helpers/user/userType';
import { logException } from 'helpers/utilities/logger';
import { roundToDecimalPlaces } from 'helpers/utilities/utilities';
import { AnalyticsProfileCacheProvider } from '../../helpers/customHooks/analyticsProfileCache';
import type { LandingPageVariant } from '../../helpers/globalsAndSwitches/landingPageSettings';
import { setHideSupportMessaginCookie } from '../../helpers/storage/contributionsCookies';
import { getSupportRegionIdConfig } from '../supportRegionConfig';
import {
	getGtmOrderIdResolver,
	getThankYouOrder,
	setThankYouOrder,
} from './checkout/helpers/sessionStorage';
import { getSupportWorkersStatusPath } from './components/createSubscription';
import type { OnboardingProductKey } from './components/onboardingComponent';
import OnboardingComponent from './components/onboardingComponent';
import { ThankYouComponent } from './components/thankYouComponent';

const SKIP_NEW_ONBOARDING_EXPERIENCE_KEY = 'gu.skipNewOnboardingExperience';

type Order = ReturnType<typeof getThankYouOrder>;

type ThankYouConversionTrackingProps = {
	order: Order;
	payment: { finalAmount: number };
	productKey?: ActiveProductKey;
	ratePlanKey?: ActiveRatePlanKey;
	currencyKey: CurrencyCode;
	mParticleConfig: AppConfig['mParticleConversions'];
};

function ThankYouConversionTracking({
	order,
	payment,
	productKey,
	ratePlanKey,
	currencyKey,
	mParticleConfig,
}: ThankYouConversionTrackingProps) {
	const { enableMParticleConversions } = useFeatureSwitches();
	const { email, transactionId } = order ?? {};
	const conversionValue = order?.finalAmount ?? payment.finalAmount;
	const paymentMethod =
		order?.paymentMethod === 'StripeExpressCheckoutElement'
			? 'Stripe'
			: order?.paymentMethod ?? 'None';
	const billingPeriod = ratePlanToBillingPeriod(ratePlanKey ?? 'OneTime');
	const conversionProductKey = productKey ?? 'Contribution';
	const contributionType =
		billingPeriodToContributionType(billingPeriod) ?? 'MONTHLY';

	useEffect(() => {
		if (order?.status !== 'success') {
			return undefined;
		}
		const sendSuccessfulConversionToGtm = (
			source: 'gtm' | 'mparticle',
			routeReason: ConversionRouteReason,
		) => {
			const conversionData = [
				conversionValue,
				contributionType,
				currencyKey,
				paymentMethod,
				conversionProductKey,
			] as const;

			successfulContributionConversion(
				...conversionData,
				source,
				transactionId ?? getGtmOrderIdResolver(order),
				routeReason,
			);
		};
		if (!transactionId) {
			sendSuccessfulConversionToGtm('gtm', 'transaction-id-missing');
			return undefined;
		}

		if (
			mParticleConfig &&
			canUseMParticleConversions(enableMParticleConversions, mParticleConfig)
		) {
			return trackMParticleConversion(
				mParticleConfig,
				() => ({
					orderId: transactionId,
					email,
					value: conversionValue,
					currency: currencyKey,
					paymentMethod: paymentMethod,
					contributionType:
						billingPeriod === BillingPeriod.Quarterly
							? 'QUARTERLY'
							: contributionType,
					productType: conversionProductKey,
					ratePlan: ratePlanKey ?? 'OneTime',
					billingPeriod,
				}),
				(source, reason) => sendSuccessfulConversionToGtm(source, reason),
				transactionId,
			);
		}
		const fallbackReason: ConversionRouteReason = !enableMParticleConversions
			? 'feature-switch-disabled'
			: !mParticleConfig
			? 'configuration-missing'
			: 'api-key-missing';
		sendSuccessfulConversionToGtm('gtm', fallbackReason);
		return undefined;
	}, [
		billingPeriod,
		contributionType,
		enableMParticleConversions,
		mParticleConfig,
		conversionProductKey,
		currencyKey,
		order,
		conversionValue,
		transactionId,
		email,
		paymentMethod,
		ratePlanKey,
	]);

	return null;
}

type ThankYouProps = {
	supportRegionId: SupportRegionId;
	appConfig: AppConfig;
	landingPageSettings: LandingPageVariant;
};

export function ThankYou({
	supportRegionId,
	appConfig,
	landingPageSettings,
}: ThankYouProps) {
	const { currencyKey } = getSupportRegionIdConfig(supportRegionId);
	const { enableThankYouOnboarding } = useFeatureSwitches();

	/** Get and validate product and ratePlan */
	const urlSearchParams = new URLSearchParams(window.location.search);
	const productFromQs = urlSearchParams.get('product');
	const ratePlanFromQs = urlSearchParams.get('ratePlan');
	const productAndRatePlan =
		productFromQs === null && ratePlanFromQs === null
			? parseProductAndRatePlanKey('OneTimeContribution', 'OneTime')
			: parseProductAndRatePlanKey(productFromQs, ratePlanFromQs);
	if (!productAndRatePlan) {
		const message = `Invalid product and rate plan supplied. Product: ${productFromQs}. Rate Plan: ${ratePlanFromQs} `;
		logException(message);
		throw new Error(message);
	}

	const searchParams = new URLSearchParams(window.location.search);
	const csrf = { token: window.guardian.csrf.token };
	const [order, setOrder] = useState(getThankYouOrder);
	const checkoutReference = searchParams.get('checkoutReference');
	const paymentReference = searchParams.get('paymentReference');
	const isPaymentReturn =
		paymentReference !== null ||
		searchParams.has('paymentStatus') ||
		searchParams.has('transactionId');
	const confirmation = appConfig.paymentConfirmation;
	const matchesPaymentReturn =
		paymentReference !== null &&
		confirmation?.paymentReference === paymentReference &&
		order?.paymentReference === paymentReference &&
		(!order.supportRegionId || order.supportRegionId === supportRegionId) &&
		!searchParams.has('product') &&
		!searchParams.has('ratePlan');
	// product
	const productParam = searchParams.get('product');
	const productKey =
		productParam && isProductKey(productParam) ? productParam : undefined;
	const product = productKey && productCatalog[productKey];
	// ratePlan
	const ratePlanParam = searchParams.get('ratePlan');
	const ratePlanKey =
		ratePlanParam && product && ratePlanParam in product.ratePlans
			? (ratePlanParam as ActiveRatePlanKey)
			: undefined;
	const ratePlan =
		ratePlanKey && product ? product.ratePlans[ratePlanKey] : undefined;
	const matchesCheckout =
		!isPaymentReturn &&
		checkoutReference !== null &&
		checkoutReference === order?.checkoutReference &&
		order.supportRegionId === supportRegionId &&
		order.productKey === (productKey ?? 'Contribution') &&
		order.ratePlanKey === (ratePlanKey ?? 'OneTime') &&
		(!searchParams.has('product') || productKey !== undefined) &&
		(!searchParams.has('ratePlan') || ratePlanKey !== undefined);
	const confirmedTransactionId = confirmation?.transactionId;
	const matchedOrder = useMemo(() => {
		if (matchesPaymentReturn) {
			return {
				...order,
				status: 'success' as const,
				transactionId: confirmedTransactionId,
			};
		}
		return matchesCheckout ? order : undefined;
	}, [matchesPaymentReturn, matchesCheckout, confirmedTransactionId, order]);
	const visibleOrder =
		matchedOrder ??
		(!order?.checkoutReference && !order?.paymentReference ? order : undefined);

	useEffect(() => {
		if (!matchesCheckout || order.status !== 'pending' || !order.trackingUri) {
			return undefined;
		}
		const statusPath = getSupportWorkersStatusPath(order.trackingUri);
		if (!statusPath) {
			return undefined;
		}

		const abortController = new AbortController();
		let cancelled = false;
		const deadline = Date.now() + 120_000;
		const isCancelled = (): boolean => cancelled || Date.now() >= deadline;
		const deadlineTimer = window.setTimeout(() => {
			abortController.abort();
			window.clearTimeout(timeout);
		}, 120_000);
		let inFlight = false;
		let timeout: number | undefined;
		let interval = 5000;
		const saveOrder = (updatedOrder: NonNullable<typeof order>) => {
			setThankYouOrder(updatedOrder);
			setOrder(updatedOrder);
		};
		const poll = async () => {
			if (
				isCancelled() ||
				inFlight ||
				getThankYouOrder()?.checkoutReference !== order.checkoutReference
			) {
				return;
			}
			if (document.visibilityState === 'hidden') {
				return;
			}
			inFlight = true;
			let finished = false;
			try {
				const response = await fetch(statusPath, {
					signal: abortController.signal,
					headers: { 'Content-Type': 'application/json' },
				});
				if (!response.ok) {
					throw new Error('Could not retrieve subscription status');
				}
				const status = (await response.json()) as StatusResponse;
				if (
					isCancelled() ||
					getThankYouOrder()?.checkoutReference !== order.checkoutReference
				) {
					return;
				}
				if (status.status === 'success') {
					finished = true;
					saveOrder({
						...order,
						status: 'success',
						transactionId:
							typeof status.transactionId === 'string'
								? status.transactionId
								: order.transactionId,
						trackingUri: undefined,
					});
				} else if (status.status === 'failure') {
					finished = true;
					saveOrder({ ...order, trackingUri: undefined });
				}
			} catch {
				// Keep waiting while the page is open; the status endpoint can be temporarily unavailable.
			} finally {
				inFlight = false;
			}
			if (!finished && !isCancelled()) {
				interval = Math.min(interval * 1.5, 30000);
				timeout = window.setTimeout(() => void poll(), interval);
			}
		};
		const onVisibilityChange = () => {
			if (document.visibilityState === 'visible') {
				window.clearTimeout(timeout);
				void poll();
			}
		};
		document.addEventListener('visibilitychange', onVisibilityChange);
		void poll();
		return () => {
			cancelled = true;
			abortController.abort();
			window.clearTimeout(timeout);
			window.clearTimeout(deadlineTimer);
			document.removeEventListener('visibilitychange', onVisibilityChange);
		};
	}, [matchesCheckout, order]);

	// contributionAmount
	const contributionParam = searchParams.get('contribution');
	const contributionAmount = contributionParam
		? roundToDecimalPlaces(parseFloat(contributionParam))
		: undefined;

	// userType: default to 'current' since it has the least specific messaging
	const userType = (searchParams.get('userType') ?? 'current') as UserType;

	let payment: {
		originalAmount: number;
		discountedAmount?: number;
		contributionAmount?: number;
		finalAmount: number;
	};
	let promotion: PromoWithCatalogInformation | undefined;

	if (!productParam && !ratePlanParam) {
		/* OneTime product */
		const finalAmount = matchedOrder?.finalAmount ?? contributionAmount ?? 0;
		payment = {
			originalAmount: finalAmount,
			finalAmount: finalAmount,
		};

		setHideSupportMessaginCookie();
	} else {
		/** Recurring product must have product & ratePlan */
		if (!productKey || !product) {
			logException('Product not found');
			return <div>Product not found</div>;
		}
		if (!ratePlanKey || !ratePlan) {
			logException('Rate plan not found');
			return <div>Rate plan not found</div>;
		}

		if (productKey === 'Contribution') {
			/** Recurring Contribution product must have contribution */
			if (!contributionAmount) {
				return <div>Contribution not specified</div>;
			}
			payment = {
				originalAmount: contributionAmount,
				finalAmount: contributionAmount,
			};
		} else {
			const productPrice =
				currencyKey in ratePlan.pricing
					? ratePlan.pricing[currencyKey]
					: undefined;
			if (!productPrice) {
				return <div>Price not found in product catalog</div>;
			}

			const billingPeriod =
				toRegularBillingPeriod(ratePlan.billingPeriod) ?? BillingPeriod.Annual;

			/** Get any promotions */
			promotion = getAppliedPromotion(
				appConfig.promotions ?? [],
				productKey,
				ratePlanKey,
				getQueryParameter('promoCode'),
			);

			const price = promotion
				? getPromotionDiscountedPrice(promotion, productPrice, billingPeriod)
				: productPrice;
			/** SupporterPlus can have an additional contribution bolted onto the base price */
			const finalAmount =
				price + (productKey === 'SupporterPlus' ? contributionAmount ?? 0 : 0);

			payment = {
				originalAmount: productPrice,
				contributionAmount,
				finalAmount,
			};
		}
	}

	const conversionTracking = (
		<ThankYouConversionTracking
			order={matchedOrder}
			payment={payment}
			productKey={productKey}
			ratePlanKey={ratePlanKey}
			currencyKey={currencyKey}
			mParticleConfig={appConfig.mParticleConversions}
		/>
	);

	if (
		enableThankYouOnboarding &&
		productKey !== undefined &&
		appConfig.settings.productsWithThankYouOnboarding.includes(productKey) &&
		storage.session.get(SKIP_NEW_ONBOARDING_EXPERIENCE_KEY) !== 'true'
	) {
		return (
			<>
				{conversionTracking}
				<AnalyticsProfileCacheProvider>
					<OnboardingComponent
						order={visibleOrder}
						supportRegionId={supportRegionId}
						csrf={csrf}
						payment={payment}
						productKey={productKey as OnboardingProductKey}
						ratePlanKey={ratePlanKey ?? 'OneTime'}
						promotion={promotion}
						identityUserType={userType}
						landingPageSettings={landingPageSettings}
					/>
				</AnalyticsProfileCacheProvider>
			</>
		);
	}

	return (
		<>
			{conversionTracking}
			<ThankYouComponent
				order={visibleOrder}
				supportRegionId={supportRegionId}
				csrf={csrf}
				payment={payment}
				productKey={productKey}
				ratePlanKey={ratePlanKey}
				productAndRatePlan={productAndRatePlan}
				promotion={promotion}
				identityUserType={userType}
				landingPageSettings={landingPageSettings}
			/>
		</>
	);
}
