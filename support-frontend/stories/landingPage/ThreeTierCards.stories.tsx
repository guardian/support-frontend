import { css } from '@emotion/react';
import { palette } from '@guardian/source/foundations';
import { currencyCodes } from '@modules/internationalisation/currency';
import type React from 'react';
import { FeatureSwitchesProvider } from 'contexts/FeatureSwitchesContext';
import { PromoTermsProvider } from 'contexts/PromoTermsContext';
import type { ThreeTierCardsProps } from 'pages/supporter-plus-landing/components/threeTierCards';
import { ThreeTierCards } from 'pages/supporter-plus-landing/components/threeTierCards';
import { withCenterAlignment } from '../../.storybook/decorators/withCenterAlignment';
import { withSourceReset } from '../../.storybook/decorators/withSourceReset';
import { fallBackLandingPageSelection } from '../../assets/helpers/abTests/landingPageAbTests';

function withFeatureSwitches(featureSwitches: Record<string, 'On' | 'Off'>) {
	return function decorator(Story: React.ComponentType) {
		// construct window.guardian.settings.switches.featureSwitches object to pass to FeatureSwitchesProvider
		const w = window as unknown as Record<string, unknown>;
		w['guardian'] ??= {};
		const guardian = w['guardian'] as Record<string, unknown>;
		guardian['settings'] ??= {};
		const settings = guardian['settings'] as Record<string, unknown>;
		settings['switches'] ??= {};
		const switches = settings['switches'] as Record<string, unknown>;
		switches['featureSwitches'] = featureSwitches;
		return (
			<FeatureSwitchesProvider>
				<Story />
			</FeatureSwitchesProvider>
		);
	};
}

export default {
	title: 'LandingPage/Three Tier Cards',
	component: ThreeTierCards,
	argTypes: {
		linkCtaClickHandler: { action: 'tier card clicked' },
		currencyId: {
			options: currencyCodes,
			control: { type: 'radio' },
		},
	},
	decorators: [
		withCenterAlignment,
		withSourceReset,
		withFeatureSwitches({ enableDeepDiscount: 'Off' }),
	],
	parameters: {
		docs: {
			description: {
				component: `three tierCards, each linking onto checkout from the three tier landing page.`,
			},
		},
	},
};

function Template(args: ThreeTierCardsProps) {
	const innerContentContainer = css`
		max-width: 940px;
		margin: 0 auto;
		text-align: center;
		background-color: ${palette.brand[400]};
		padding: 25px;
	`;
	return (
		<div css={innerContentContainer}>
			<PromoTermsProvider>
				<ThreeTierCards {...args} />
			</PromoTermsProvider>
		</div>
	);
}

Template.args = {} as Record<string, unknown>;

export const Default = Template.bind({});

Default.args = {
	cardsContent: [
		{
			isUserSelected: false,
			price: 5,
			tierProductAndRatePlan: {
				productKey: 'Contribution',
				ratePlanKey: 'Monthly',
			},
			...fallBackLandingPageSelection.products.Contribution,
		},
		{
			isUserSelected: false,
			price: 10,
			tierProductAndRatePlan: {
				productKey: 'SupporterPlus',
				ratePlanKey: 'Monthly',
			},
			...fallBackLandingPageSelection.products.SupporterPlus,
		},
		{
			isUserSelected: true,
			price: 25,
			tierProductAndRatePlan: {
				productKey: 'DigitalSubscription',
				ratePlanKey: 'Monthly',
			},
			...fallBackLandingPageSelection.products.DigitalSubscription,
		},
	],
	currencyId: 'GBP',
	paymentFrequency: 'MONTHLY',
};

export const BillingPeriodsCopy = Template.bind({});

BillingPeriodsCopy.args = {
	cardsContent: [
		{
			isUserSelected: false,
			price: 5,
			tierProductAndRatePlan: {
				productKey: 'Contribution',
				ratePlanKey: 'Monthly',
			},
			...fallBackLandingPageSelection.products.Contribution,
		},
		{
			isUserSelected: false,
			price: 10,
			tierProductAndRatePlan: {
				productKey: 'SupporterPlus',
				ratePlanKey: 'Monthly',
			},
			...fallBackLandingPageSelection.products.SupporterPlus,
			billingPeriodsCopy: 'From %%PRICE_PRODUCT_WEEKLY%% per week',
		},
		{
			isUserSelected: true,
			price: 25,
			tierProductAndRatePlan: {
				productKey: 'DigitalSubscription',
				ratePlanKey: 'Monthly',
			},
			...fallBackLandingPageSelection.products.DigitalSubscription,
			promotion: {
				promoCode: 'STORY_PROMO',
				name: 'Story promo',
				campaignCode: 'STORY_CAMPAIGN',
				appliesTo: {
					productRatePlanIds: [],
					countries: [],
					catalogRatePlans: [],
				},
				startTimestamp: '2025-01-01T00:00:00.000Z',
				discount: {
					amount: 36,
					durationMonths: 12,
				},
			},
		},
	],
	currencyId: 'GBP',
	billingPeriod: 'Monthly',
};

export const WeeklyPricing = Template.bind({});

WeeklyPricing.args = {
	cardsContent: [
		{
			isUserSelected: false,
			price: 5,
			tierProductAndRatePlan: {
				productKey: 'Contribution',
				ratePlanKey: 'Monthly',
			},
			...fallBackLandingPageSelection.products.Contribution,
		},
		{
			isUserSelected: false,
			price: 10,
			tierProductAndRatePlan: {
				productKey: 'SupporterPlus',
				ratePlanKey: 'Monthly',
			},
			...fallBackLandingPageSelection.products.SupporterPlus,
		},
		{
			isUserSelected: true,
			price: 25,
			tierProductAndRatePlan: {
				productKey: 'DigitalSubscription',
				ratePlanKey: 'Monthly',
			},
			...fallBackLandingPageSelection.products.DigitalSubscription,
		},
	],
	currencyId: 'GBP',
	paymentFrequency: 'MONTHLY',
	showWeeklyPrice: true,
};

export const WeeklyPricingWithPromotion = Template.bind({});

WeeklyPricingWithPromotion.args = {
	cardsContent: [
		{
			isUserSelected: false,
			price: 5,
			tierProductAndRatePlan: {
				productKey: 'Contribution',
				ratePlanKey: 'Monthly',
			},
			...fallBackLandingPageSelection.products.Contribution,
		},
		{
			isUserSelected: false,
			price: 10,
			tierProductAndRatePlan: {
				productKey: 'SupporterPlus',
				ratePlanKey: 'Monthly',
			},
			...fallBackLandingPageSelection.products.SupporterPlus,
		},
		{
			isUserSelected: true,
			price: 25,
			tierProductAndRatePlan: {
				productKey: 'DigitalSubscription',
				ratePlanKey: 'Monthly',
			},
			...fallBackLandingPageSelection.products.DigitalSubscription,
			promotion: {
				promoCode: 'STORY_PROMO',
				name: 'Story promo',
				campaignCode: 'STORY_CAMPAIGN',
				appliesTo: {
					productRatePlanIds: [],
					countries: [],
					catalogRatePlans: [],
				},
				startTimestamp: '2025-01-01T00:00:00.000Z',
				discount: {
					amount: 36,
					durationMonths: 12,
				},
			},
		},
	],
	currencyId: 'GBP',
	billingPeriod: 'Monthly',
	showWeeklyPrice: true,
};
