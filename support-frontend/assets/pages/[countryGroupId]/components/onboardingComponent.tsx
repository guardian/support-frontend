import { css } from '@emotion/react';
import { storage } from '@guardian/libs';
import { space } from '@guardian/source/foundations';
import type { SupportRegionId } from '@modules/internationalisation/countryGroup';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import { useEffect, useRef, useState } from 'preact/hooks';
import { useSearchParams } from 'react-router';
import ContentBox from 'components/onboarding/contentBox';
import { getOnboardingProductTitle } from 'components/onboarding/onboardingProductCopy';
import { OnboardingSteps } from 'components/onboarding/onboardingSteps';
import type {
	CurrentUserState,
	HandleStepNavigationFunction,
	OnboardingMessageEventData,
} from 'components/onboarding/onboardingTypes';
import { OnboardingAppsDiscovery } from 'components/onboarding/sections/appsDiscovery';
import { OnboardingCompleted } from 'components/onboarding/sections/completed';
import { OnboardingDigitalPlusDiscovery } from 'components/onboarding/sections/digitalPlusDiscovery';
import { OnboardingShareAccess } from 'components/onboarding/sections/shareAccess';
import OnboardingSummary, {
	OnboardingSummarySuccessfulSignIn,
} from 'components/onboarding/sections/summary';
import useAnalyticsProfile from 'helpers/customHooks/useAnalyticsProfile';
import type { LandingPageVariant } from 'helpers/globalsAndSwitches/landingPageSettings';
import type { NewsletterSubscription } from 'helpers/identity/newsletters';
import { getNewslettersSubscriptions } from 'helpers/identity/newsletters';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import * as cookie from 'helpers/storage/cookie';
import type { CsrfState } from 'helpers/types/csrf';
import { getUser } from 'helpers/user/user';
import type { UserType } from 'helpers/user/userType';
import { getSupportRegionIdConfig } from 'pages/supportRegionConfig';
import OnboardingLayout from '../../../components/onboarding/layout';
import type { getThankYouOrder } from '../checkout/helpers/sessionStorage';

const identityFrameStyles = css`
	overflow: hidden;
	border-radius: ${space[2]}px;
`;

export type OnboardingProductKey = Extract<
	ActiveProductKey,
	'SupporterPlus' | 'DigitalSubscription'
>;

export interface OnboardingProps {
	supportRegionId: SupportRegionId;
	csrf: CsrfState;
	payment: {
		originalAmount: number;
		contributionAmount?: number;
		finalAmount: number;
	};
	productKey?: OnboardingProductKey;
	ratePlanKey: ActiveRatePlanKey;
	promotion?: PromoWithCatalogInformation;
	landingPageSettings: LandingPageVariant;
	identityUserType: UserType;
	order: ReturnType<typeof getThankYouOrder>;
}

function OnboardingComponent({
	supportRegionId,
	csrf,
	payment,
	productKey,
	ratePlanKey,
	promotion,
	landingPageSettings,
	identityUserType,
	order,
}: OnboardingProps) {
	if (!order) {
		const sessionStorageOrder = storage.session.get('thankYouOrder');
		return (
			<div>Unable to read your order {JSON.stringify(sessionStorageOrder)}</div>
		);
	}

	const { countryGroupId } = getSupportRegionIdConfig(supportRegionId);
	const productTitle = getOnboardingProductTitle(
		productKey,
		landingPageSettings,
	);

	const scrollToTopRef = useRef<HTMLDivElement>(null);

	// -------------
	// Fetch newsletters from Identity API
	const [userNewslettersSubscriptions, setUserNewslettersSubscriptions] =
		useState<NewsletterSubscription[] | null>(null);

	const fetchUserNewslettersSubscriptions = async () => {
		try {
			const newslettersData = await getNewslettersSubscriptions(csrf);
			setUserNewslettersSubscriptions(newslettersData);
			console.debug('User Newsletters Subscriptions fetched:', newslettersData);
		} catch (error) {
			console.error('Error fetching User Newsletters Subscriptions:', error);
		}
	};

	useEffect(() => {
		void fetchUserNewslettersSubscriptions();
	}, []);

	const { isSignedIn } = getUser();
	const {
		hasMobileAppDownloaded,
		hasFeastMobileAppDownloaded,
		loadAnalyticsData,
	} = useAnalyticsProfile();
	const searchParams = useSearchParams();

	const userNotSignedIn = !isSignedIn && identityUserType === 'current';
	const guestUser = !isSignedIn && identityUserType === 'new';

	const documentLocation = document.location;
	const iframeOrigin = `${
		documentLocation.protocol
	}//${documentLocation.hostname.replace('support', 'profile')}`;

	const getIframeTargetUrl = (email: string) => {
		const iframeTargetUrl = new URL(
			`${iframeOrigin}${
				guestUser ? '/iframed/register/email' : '/iframed/signin'
			}`,
		);

		if (email) {
			iframeTargetUrl.searchParams.set(
				'prepopulateEmail',
				encodeURIComponent(email),
			);
		}

		return iframeTargetUrl.toString();
	};

	const [currentStep, setCurrentStep] = useState<OnboardingSteps>();
	const [showIdentityIframe, setShowIdentityIframe] = useState(
		userNotSignedIn || guestUser,
	);
	const [userState, setUserState] = useState<CurrentUserState>(
		'existingUserSignedIn',
	);
	const identityIframeRef = useRef<HTMLIFrameElement>(null);

	// Handle URL params and set the current step from navigation
	const handleStepNavigation: HandleStepNavigationFunction = (targetStep) => {
		searchParams[1]((prev) => {
			prev.set('step', targetStep);
			return prev;
		});
	};

	useEffect(() => {
		if (searchParams[0].has('step')) {
			const urlStep = searchParams[0].get('step') as OnboardingSteps;
			setCurrentStep(urlStep);

			requestAnimationFrame(() => {
				scrollToTopRef.current?.scrollIntoView({ behavior: 'smooth' });
			});
		} else {
			setCurrentStep(OnboardingSteps.Summary);
			searchParams[1]((prev) => {
				prev.set('step', OnboardingSteps.Summary);
				return prev;
			});
		}
	}, [searchParams]);

	const triggerOAuthFlow = () => {
		try {
			// Hidden iframe to trigger the OAuth flow. This will set the GU_ACCESS_TOKEN and GU_ID_TOKEN cookies.
			// Poll for the access token cookie until it is available.
			const iframe = document.createElement('iframe');
			iframe.style.display = 'none';
			iframe.src = '/oauth/authorize';

			document.body.appendChild(iframe);

			const MAX_ATTEMPTS = 30;
			const POLL_INTERVAL = 200;
			let attempts = 0;

			const pollForAccessToken = () => {
				attempts++;

				const hasAccessToken = cookie.get('GU_ACCESS_TOKEN');

				if (hasAccessToken) {
					document.body.removeChild(iframe);

					void fetchUserNewslettersSubscriptions();
					void loadAnalyticsData();
				} else if (attempts < MAX_ATTEMPTS) {
					setTimeout(pollForAccessToken, POLL_INTERVAL);
				} else {
					document.body.removeChild(iframe);
				}
			};

			setTimeout(pollForAccessToken, POLL_INTERVAL);
		} catch (error) {
			console.error('Failed to trigger OAuth flow:', error);
		}
	};

	// Handle iframe message from the identity iframe
	useEffect(() => {
		const receiveIframeMessage = (
			event: MessageEvent<OnboardingMessageEventData>,
		) => {
			if (event.origin !== iframeOrigin) {
				return;
			}

			const data = event.data;

			if (data.type === 'iframeHeightChange') {
				const iframeEl = identityIframeRef.current;

				if (iframeEl) {
					iframeEl.style.height = `${data.value}px`;
				}
			}

			if (data.type === 'userStateChange') {
				if (['userSignedIn', 'userRegistered'].includes(data.value)) {
					setUserState(data.value);
					setShowIdentityIframe(false);

					triggerOAuthFlow();
				}
			}

			if (data.type === 'iframedLinkClicked') {
				switch (data.value) {
					case 'recaptchaPrivacyPolicy':
						window.location.href = 'https://policies.google.com/privacy';
						break;
					case 'recaptchaTerms':
						window.location.href = 'https://policies.google.com/terms';
						break;
				}
			}
		};

		window.addEventListener('message', receiveIframeMessage);

		return () => {
			window.removeEventListener('message', receiveIframeMessage);
		};
	}, []);

	return (
		<OnboardingLayout
			flow="supporter"
			scrollToTopRef={scrollToTopRef}
			onboardingStep={currentStep ?? OnboardingSteps.Summary}
			landingPageSettings={landingPageSettings}
			productKey={productKey}
		>
			{currentStep === OnboardingSteps.Summary && (
				<>
					<ContentBox
						cssOverrides={css`
							margin-top: ${space[5]}px;
						`}
					>
						{showIdentityIframe ? (
							<iframe
								ref={identityIframeRef}
								src={getIframeTargetUrl(order.email)}
								width="100%"
								css={identityFrameStyles}
							/>
						) : (
							<OnboardingSummarySuccessfulSignIn
								handleStepNavigation={handleStepNavigation}
								userState={userState}
								userNewslettersSubscriptions={userNewslettersSubscriptions}
								csrf={csrf}
								productKey={productKey}
								productTitle={productTitle}
							/>
						)}
					</ContentBox>
					<OnboardingSummary
						order={order}
						productKey={productKey}
						landingPageSettings={landingPageSettings}
						supportRegionId={supportRegionId}
						csrf={csrf}
						payment={payment}
						identityUserType={identityUserType}
						ratePlanKey={ratePlanKey}
						promotion={promotion}
					/>
				</>
			)}
			{(currentStep === OnboardingSteps.GuardianApp ||
				currentStep === OnboardingSteps.FeastApp) && (
				<OnboardingAppsDiscovery
					hasMobileAppDownloaded={hasMobileAppDownloaded}
					hasFeastMobileAppDownloaded={hasFeastMobileAppDownloaded}
					onboardingStep={currentStep}
					handleStepNavigation={handleStepNavigation}
					supporterRegion={supportRegionId}
				/>
			)}
			{currentStep === OnboardingSteps.DigitalPlus && (
				<OnboardingDigitalPlusDiscovery
					handleStepNavigation={handleStepNavigation}
					nextStep={OnboardingSteps.ShareAccess}
					backStep={OnboardingSteps.Summary}
				/>
			)}
			{currentStep === OnboardingSteps.ShareAccess && (
				<OnboardingShareAccess handleStepNavigation={handleStepNavigation} />
			)}
			{currentStep === OnboardingSteps.Completed && (
				<OnboardingCompleted
					productKey={productKey}
					landingPageSettings={landingPageSettings}
					countryGroupId={countryGroupId}
				/>
			)}
		</OnboardingLayout>
	);
}

export default OnboardingComponent;
