import { css } from '@emotion/react';
import { palette } from '@guardian/source/foundations';
import { currencyCodes } from '@modules/internationalisation/currency';
import { PromoTermsProvider } from 'contexts/PromoTermsContext';
import { defaultCardTheme, redCardTheme } from 'helpers/landingPage/cardTheme';
import type { ThreeTierCardProps } from 'pages/supporter-plus-landing/components/threeTierCard';
import { ThreeTierCard } from 'pages/supporter-plus-landing/components/threeTierCard';
import { withCenterAlignment } from '../../.storybook/decorators/withCenterAlignment';
import { withSourceReset } from '../../.storybook/decorators/withSourceReset';
import { fallBackLandingPageSelection } from '../../assets/helpers/abTests/landingPageAbTests';

const promotionEURCountries = {
	name: 'SupportPlusAndGuardianWeekly',
	description: 'Supporter Plus and Guardian Weekly',
	promoCode: '3TIER_WEEKLY_EU_MONTHLY_V2',
	discountedPrice: 30,
	discount: {
		amount: 22.09,
		durationMonths: 12,
	},
} as const;

export default {
	title: 'LandingPage/Three Tier Card',
	component: ThreeTierCard,
	argTypes: {
		cardTier: 1,
		promoCount: 1,
		linkCtaClickHandler: { action: 'tier card clicked' },
		currencyId: {
			options: currencyCodes,
			control: { type: 'radio' },
		},
	},
	decorators: [withCenterAlignment, withSourceReset],
	parameters: {
		docs: {
			description: {
				component: `A tierCard component linking onto checkout from the three tier landing page.`,
			},
		},
	},
};

function Template(args: ThreeTierCardProps) {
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
				<ThreeTierCard {...args} />;
			</PromoTermsProvider>
		</div>
	);
}

Template.args = {} as Record<string, unknown>;

export const DefaultTheme = Template.bind({});

DefaultTheme.args = {
	isSubdued: false,
	currencyId: 'GBP',
	cardTier: 2,
	billingPeriod: 'Monthly',
	deepDiscount: false,
	cardContent: {
		...fallBackLandingPageSelection.products.SupporterPlus,
		tierProductAndRatePlan: {
			productKey: 'SupporterPlus',
			ratePlanKey: 'Monthly',
		},
		isDefaultProductSelected: false,
		isUserSelected: false,
		price: 12,
		cta: { copy: 'Support' },
		label: { copy: 'Highest impact' },
		link: '',
	},
	cardTheme: defaultCardTheme,
};

export const RedTheme = Template.bind({});

RedTheme.args = {
	isSubdued: false,
	currencyId: 'GBP',
	cardTier: 2,
	billingPeriod: 'Monthly',
	deepDiscount: false,
	cardContent: {
		...fallBackLandingPageSelection.products.SupporterPlus,
		tierProductAndRatePlan: {
			productKey: 'SupporterPlus',
			ratePlanKey: 'Monthly',
		},
		isDefaultProductSelected: false,
		isUserSelected: false,
		price: 12,
		cta: { copy: 'Support' },
		label: { copy: 'Highest impact' },
		link: '',
	},
	cardTheme: redCardTheme,
};

export const Promotion = Template.bind({});

Promotion.args = {
	isSubdued: false,
	currencyId: 'EUR',
	cardTier: 3,
	billingPeriod: 'Monthly',
	deepDiscount: false,
	cardContent: {
		...fallBackLandingPageSelection.products.DigitalSubscription,
		tierProductAndRatePlan: {
			productKey: 'DigitalSubscription',
			ratePlanKey: 'Monthly',
		},
		isDefaultProductSelected: false,
		isUserSelected: false,
		price: 38.5,
		cta: { copy: 'Support' },
		label: { copy: 'Highest impact' },
		promotion: promotionEURCountries,
		link: '',
	},
	cardTheme: defaultCardTheme,
};

export const IntroductoryPromotion = Template.bind({});

IntroductoryPromotion.args = {
	isSubdued: false,
	currencyId: 'EUR',
	cardTier: 3,
	billingPeriod: 'Monthly',
	deepDiscount: false,
	cardContent: {
		...fallBackLandingPageSelection.products.DigitalSubscription,
		tierProductAndRatePlan: {
			productKey: 'DigitalSubscription',
			ratePlanKey: 'Monthly',
		},
		isDefaultProductSelected: false,
		isUserSelected: false,
		price: 38.5,
		cta: { copy: 'Support' },
		label: { copy: 'Highest impact' },
		promotion: { ...promotionEURCountries, isIntroductoryPricing: true },
		link: '',
	},
	cardTheme: defaultCardTheme,
};

export const BillingPeriodsCopy = Template.bind({});
BillingPeriodsCopy.args = {
	isSubdued: false,
	currencyId: 'GBP',
	cardTier: 2,
	billingPeriod: 'Monthly',
	deepDiscount: false,
	cardContent: {
		...fallBackLandingPageSelection.products.SupporterPlus,
		tierProductAndRatePlan: {
			productKey: 'SupporterPlus',
			ratePlanKey: 'Monthly',
		},
		isDefaultProductSelected: false,
		isUserSelected: false,
		price: 12,
		cta: { copy: 'Support' },
		label: { copy: 'Highest impact' },
		link: '',
		billingPeriodsCopy:
			'From %%PRICE_PRODUCT_WEEKLY%% per week, billed monthly or annually.',
	},
	cardTheme: defaultCardTheme,
};

export const PromotionWithBillingPeriodsCopy = Template.bind({});

PromotionWithBillingPeriodsCopy.args = {
	isSubdued: false,
	currencyId: 'EUR',
	cardTier: 3,
	billingPeriod: 'Monthly',
	deepDiscount: false,
	cardContent: {
		...fallBackLandingPageSelection.products.DigitalSubscription,
		tierProductAndRatePlan: {
			productKey: 'DigitalSubscription',
			ratePlanKey: 'Monthly',
		},
		isDefaultProductSelected: false,
		isUserSelected: false,
		price: 38.5,
		cta: { copy: 'Support' },
		label: { copy: 'Highest impact' },
		promotion: promotionEURCountries,
		link: '',
		billingPeriodsCopy:
			'From %%PRICE_PRODUCT_WEEKLY%% per week, billed monthly or annually.',
	},
	cardTheme: defaultCardTheme,
};

export const WeeklyPricing = Template.bind({});

WeeklyPricing.args = {
	isSubdued: false,
	currencyId: 'GBP',
	cardTier: 2,
	billingPeriod: 'Monthly',
	deepDiscount: false,
	cardContent: {
		...fallBackLandingPageSelection.products.SupporterPlus,
		tierProductAndRatePlan: {
			productKey: 'SupporterPlus',
			ratePlanKey: 'Monthly',
		},
		isDefaultProductSelected: false,
		isUserSelected: false,
		price: 12,
		cta: { copy: 'Support' },
		label: { copy: 'Highest impact' },
		link: '',
	},
	cardTheme: defaultCardTheme,
	showWeeklyPrice: true,
};

export const WeeklyPricingWithPromotion = Template.bind({});

WeeklyPricingWithPromotion.args = {
	isSubdued: false,
	currencyId: 'EUR',
	cardTier: 3,
	billingPeriod: 'Monthly',
	deepDiscount: false,
	cardContent: {
		...fallBackLandingPageSelection.products.DigitalSubscription,
		tierProductAndRatePlan: {
			productKey: 'DigitalSubscription',
			ratePlanKey: 'Monthly',
		},
		isDefaultProductSelected: false,
		isUserSelected: false,
		price: 38.5,
		cta: { copy: 'Support' },
		label: { copy: 'Highest impact' },
		promotion: promotionEURCountries,
		link: '',
	},
	cardTheme: defaultCardTheme,
	showWeeklyPrice: true,
};
