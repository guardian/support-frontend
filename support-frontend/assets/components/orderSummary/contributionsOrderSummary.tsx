import { css } from '@emotion/react';
import {
	from,
	headlineBold24,
	neutral,
	palette,
	space,
	textSans14,
	textSans15,
	textSans17,
} from '@guardian/source/foundations';
import {
	Button,
	SvgChevronDownSingle,
} from '@guardian/source/react-components';
import type { Currency } from '@guardian/support-service-lambdas/modules/internationalisation/src/currency';
import type { SupportRegionId } from '@modules/internationalisation/countryGroup';
import type { BillingPeriod } from '@modules/product/billingPeriod';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import { useState } from 'react';
import {
	BenefitsCheckList,
	type BenefitsCheckListData,
} from 'components/checkoutBenefits/benefitsCheckList';
import { CheckoutNudgeSelector } from 'components/checkoutNudge/checkoutNudge';
import { type Payment, simpleFormatAmount } from 'helpers/forms/checkouts';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { ratePlanToBillingPeriod } from 'helpers/productPrice/billingPeriods';
import { getPromotionDiscountedPrice } from 'helpers/productPrice/promotionPricing';
import type { TaxRateConfig } from 'helpers/salesTax/getEstimatedSalesTaxConfig';
import { isSundayOnlyNewspaperSub } from 'pages/[countryGroupId]/helpers/isSundayOnlyNewspaperSub';
import { useDmccLayout } from 'pages/[countryGroupId]/helpers/useDMCCLayout';
import type { StudentDiscount } from 'pages/[countryGroupId]/student/helpers/discountDetails';
import {
	isContributionOnlyProduct,
	isGuardianWeeklyDigitalProduct,
	isGuardianWeeklyGiftProduct,
	isGuardianWeeklyProduct,
} from 'pages/supporter-plus-thank-you/components/thankYouHeader/utils/productMatchers';
import type { CheckoutNudgeSettings } from '../../helpers/abTests/checkoutNudgeAbTests';
import type { LandingPageVariant } from '../../helpers/globalsAndSwitches/landingPageSettings';
import { calculateWeeklyPrice } from '../../helpers/utilities/utilities';
import { PriceBreakdown } from './priceBreakdown';

const componentStyles = css`
	${textSans17}
`;

const summaryRow = css`
	display: flex;
	justify-content: space-between;
	align-items: baseline;
	padding: 4px 0 8px 0;
`;

const rowSpacing = css`
	&:not(:last-child) {
		margin-bottom: ${space[5]}px;

		${from.desktop} {
			margin-bottom: ${space[6]}px;
		}
	}
`;

const priceRowSpacing = (isweeklyPrice: boolean) => css`
	margin-top: ${isweeklyPrice ? space[6] : space[8]}px;
`;

const headingRow = css`
	padding-top: ${space[2]}px;

	${from.desktop} {
		padding-top: 0;
	}
`;

const headingCss = css`
	${headlineBold24}
	${from.tablet} {
		font-size: 28px;
	}
`;

const hrCss = css`
	border: none;
	height: 1px;
	background-color: ${palette.neutral[86]};
	margin: 0;
`;

const buttonOverrides = css`
	min-height: unset;
	height: unset;
	text-decoration: none;
	${textSans14};
	color: ${palette.neutral[20]};

	.src-button-space {
		width: ${space[1]}px;
	}
`;

const iconCss = (flip: boolean) => css`
	svg {
		max-width: ${space[4]}px;
		transition: transform 0.3s ease-in-out;

		${flip ? 'transform: rotate(180deg);' : ''}
	}
`;

const checklistContainer = css`
	margin-top: ${space[5]}px;
`;

const detailsSection = css`
	display: flex;
	flex-direction: column;
	margin-bottom: ${space[5]}px;

	${from.desktop} {
		margin-bottom: ${space[6]}px;
	}
`;

const subscriptionStartAndDelivery = css`
	${textSans15};
	color: ${neutral[38]};
	margin-top: ${space[3]}px;
`;
const termsAndConditions = css`
	${textSans15};
	color: ${neutral[7]};
	border: 1px solid ${neutral[46]};
	border-radius: ${space[3]}px;
	background-color: ${neutral[97]};
	padding: ${space[2]}px ${space[3]}px;
	& div:nth-child(2) {
		margin-top: ${space[3]}px;
		${textSans14};
	}
`;

const termsAndConditionsDmcc = css`
	${textSans15};
	color: ${neutral[38]};
	padding-top: ${space[2]}px;
`;

const startDateWeeklyDigitalList = css`
	${textSans15};
	color: ${neutral[7]};
	border: 1px solid ${neutral[46]};
	border-radius: ${space[3]}px;
	background-color: ${neutral[97]};
	padding: ${space[2]}px ${space[3]}px;
	margin-top: ${space[3]}px;
`;

export type ContributionsOrderSummaryProps = {
	productKey: ActiveProductKey;
	productLabel: string;
	ratePlanKey: ActiveRatePlanKey;
	payment: Payment;
	currency: Currency;
	enableCheckList: boolean;
	checkListData: BenefitsCheckListData[];
	startDate: JSX.Element | undefined;
	landingPageSettings: LandingPageVariant;
	taxRateConfig: TaxRateConfig;
	ratePlanLabel?: string;
	promotion?: PromoWithCatalogInformation;
	billingPeriod: BillingPeriod;
	onCheckListToggle?: (opening: boolean) => void;
	headerButton?: React.ReactNode;
	tsAndCs: React.ReactNode;
	tsAndCsDmcc?: React.ReactNode;
	studentDiscount?: StudentDiscount;
	supportRegionId: SupportRegionId;
	nudgeSettings?: CheckoutNudgeSettings;
};

export function ContributionsOrderSummary({
	productKey,
	productLabel,
	ratePlanKey,
	payment,
	currency,
	enableCheckList,
	checkListData,
	startDate,
	landingPageSettings,
	taxRateConfig,
	ratePlanLabel,
	promotion,
	billingPeriod,
	onCheckListToggle,
	headerButton,
	tsAndCs,
	tsAndCsDmcc,
	studentDiscount,
	supportRegionId,
	nudgeSettings,
}: ContributionsOrderSummaryProps): JSX.Element {
	const isDmcc = !!tsAndCsDmcc;
	const { originalAmount } = payment;
	const [showCheckList, setCheckList] = useState(false);
	const isSundayOnlyNewspaperSubscription = isSundayOnlyNewspaperSub(
		productKey,
		ratePlanKey,
	);
	const hasCheckList = enableCheckList && checkListData.length > 0;
	const checkList = hasCheckList && (
		<BenefitsCheckList
			benefitsCheckListData={checkListData}
			style="compact"
			iconColor={palette.brand[500]}
		/>
	);

	const fullPrice =
		studentDiscount?.fullPriceWithCurrency ??
		simpleFormatAmount(currency, originalAmount);
	const billingPeriodObj = ratePlanToBillingPeriod(ratePlanKey);
	const promotionPrice = promotion
		? getPromotionDiscountedPrice(promotion, originalAmount, billingPeriodObj)
		: originalAmount;
	const promoDiscountPrice =
		promotion && simpleFormatAmount(currency, promotionPrice);
	const discountPrice =
		studentDiscount?.discountPriceWithCurrency ?? promoDiscountPrice;
	const title = `Your ${
		isContributionOnlyProduct(productKey) ? 'support' : 'subscription'
	}`;

	const isWeeklyGift = isGuardianWeeklyGiftProduct(productKey, ratePlanKey);
	const isWeeklyDigital = isGuardianWeeklyDigitalProduct(
		productKey,
		ratePlanKey,
	);
	const isWeekly = isGuardianWeeklyProduct(productKey);

	const forceWeeklyPricing =
		window.location.search.includes('force-weekly=true');
	const isWeeklyPricing =
		forceWeeklyPricing || landingPageSettings.name.includes('WEEKLY_PRICE');

	const getDiscountDurationText = (durationMonths: number) => {
		if (durationMonths === 12) {
			return '1 year';
		}
		if (durationMonths === 1) {
			return '1 month';
		}
		return `${durationMonths} months`;
	};

	const savingText = promotion?.discount
		? `You're saving ${
				promotion.discount.amount
		  }% for ${getDiscountDurationText(promotion.discount.durationMonths)}`
		: null;

	const weeklyPrice =
		isWeeklyPricing && !isWeeklyGift && !isWeeklyDigital && !isWeekly
			? simpleFormatAmount(
					currency,
					calculateWeeklyPrice(promotionPrice, billingPeriodObj),
			  )
			: undefined;

	return (
		<div css={componentStyles}>
			<div css={[summaryRow, rowSpacing, headingRow]}>
				<h2 css={headingCss}>{title}</h2>
				{headerButton}
			</div>
			<hr css={hrCss} />
			<div css={detailsSection}>
				<div css={summaryRow}>
					<div>
						{ratePlanLabel && <p>{ratePlanLabel}</p>}
						<p>
							{isWeeklyGift
								? 'Guardian Weekly Gift Subscription'
								: productLabel}
						</p>
					</div>
					{(hasCheckList || isSundayOnlyNewspaperSubscription) && (
						<Button
							priority="subdued"
							aria-expanded={showCheckList ? 'true' : 'false'}
							onClick={() => {
								onCheckListToggle?.(!showCheckList);
								setCheckList(!showCheckList);
							}}
							icon={<SvgChevronDownSingle />}
							iconSide="right"
							cssOverrides={[buttonOverrides, iconCss(showCheckList)]}
						>
							{showCheckList ? 'Hide details' : 'View details'}
						</Button>
					)}
				</div>

				{hasCheckList && showCheckList && (
					<>
						<div css={checklistContainer}>{checkList}</div>
					</>
				)}
			</div>
			<hr css={hrCss} />
			<PriceBreakdown
				weeklyPrice={weeklyPrice}
				fullPrice={fullPrice}
				discountPrice={discountPrice}
				savingText={savingText}
				isWeeklyGift={isWeeklyGift}
				currency={currency}
				payment={payment}
				taxRateConfig={taxRateConfig}
				studentDiscount={studentDiscount}
				billingPeriod={billingPeriod}
				isIntroductoryPricing={promotion?.isIntroductoryPricing ?? false}
				isDmcc={isDmcc}
			/>
			{isDmcc && <div css={termsAndConditionsDmcc}>{tsAndCsDmcc}</div>}
			{!isDmcc && !!tsAndCs && (
				<div css={priceRowSpacing(isWeeklyPricing)}>
					{!!tsAndCs && <div css={termsAndConditions}>{tsAndCs}</div>}
				</div>
			)}
			{!isDmcc && startDate && <div css={startDateWeeklyDigitalList}>{startDate}</div>}
			{nudgeSettings && (
				<CheckoutNudgeSelector
					nudgeSettings={nudgeSettings}
					currentProduct={productKey}
					currentRatePlan={ratePlanKey}
					supportRegionId={supportRegionId}
					landingPageSettings={landingPageSettings}
				/>
			)}
		</div>
	);
}
