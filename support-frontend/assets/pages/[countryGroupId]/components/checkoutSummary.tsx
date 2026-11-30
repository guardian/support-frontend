import { css } from '@emotion/react';
import { space } from '@guardian/source/foundations';
import { InfoSummary } from '@guardian/source-development-kitchen/react-components';
import type { CountryCode } from '@modules/internationalisation/country';
import { SupportRegionId } from '@modules/internationalisation/countryGroup';
import { BillingPeriod } from '@modules/product/billingPeriod';
import type { PaperFulfilmentOptions } from '@modules/product/fulfilmentOptions';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import { Box, BoxContents } from 'components/checkoutBox/checkoutBox';
import { ContributionsOrderSummary } from 'components/orderSummary/contributionsOrderSummary';
import { GuardianWeeklyDigitalOrderSummaryStartDate } from 'components/orderSummary/guardianWeeklyDigitalOrderSummaryStartDate';
import { OrderSummaryTsAndCs } from 'components/orderSummary/orderSummaryTsAndCs';
import { OrderSummaryTsAndCsDmcca } from 'components/orderSummary/orderSummmaryTsAndCsDmcc';
import { isContributionsOnlyCountry } from 'helpers/contributions';
import type { Payment } from 'helpers/forms/checkouts';
import type { AppConfig } from 'helpers/globalsAndSwitches/window';
import {
	type ActiveProductKey,
	type ActiveRatePlanKey,
	getProductDescription,
} from 'helpers/productCatalog';
import type { TaxRateConfig } from 'helpers/salesTax/getEstimatedSalesTaxConfig';
import { trackComponentClick } from 'helpers/tracking/behaviour';
import { parameteriseUrl } from 'helpers/urls/routes';
import { getPrintPlusDigitalBenefits } from 'pages/paper-subscription-landing/planData';
import {
	isGuardianWeeklyDigitalProduct,
	isGuardianWeeklyGiftProduct,
} from 'pages/supporter-plus-thank-you/components/thankYouHeader/utils/productMatchers';
import type { CheckoutNudgeSettings } from '../../../helpers/abTests/checkoutNudgeAbTests';
import type { LandingPageVariant } from '../../../helpers/globalsAndSwitches/landingPageSettings';
import { formatUserDate } from '../../../helpers/utilities/dateConversions';
import { getSupportRegionIdConfig } from '../../supportRegionConfig';
import {
	addSourceContextToPath,
	buildBackButtonPath,
} from '../checkout/helpers/backButton';
import {
	getBenefitsChecklist,
	getProductBenefitsChecklist,
} from '../checkout/helpers/benefitsChecklist';
import type { DmccLayouts } from '../helpers/useDMCCLayout';
import { ukSpecificAdditionalBenefit } from '../student/components/StudentHeader';
import type { StudentDiscount } from '../student/helpers/discountDetails';
import { BackButton } from './backButton';
import { shorterBoxMargin } from './form';

const alertStyles = css`
	margin-bottom: ${space[6]}px;
`;

type CheckoutSummaryProps = {
	supportRegionId: SupportRegionId;
	appConfig: AppConfig;
	productKey: ActiveProductKey;
	ratePlanKey: ActiveRatePlanKey;
	payment: Payment;
	countryId: CountryCode;
	landingPageSettings: LandingPageVariant;
	weeklyDeliveryDate: Date;
	thresholdAmount: number;
	backButtonOrigin: string;
	backButtonPathOverride: string | null;
	taxRateConfig: TaxRateConfig;
	promotion?: PromoWithCatalogInformation;
	forcedCountry?: string;
	studentDiscount?: StudentDiscount;
	nudgeSettings?: CheckoutNudgeSettings;
	dmcc: DmccLayouts;
};

export default function CheckoutSummary({
	supportRegionId,
	appConfig,
	productKey,
	ratePlanKey,
	payment,
	countryId,
	landingPageSettings,
	weeklyDeliveryDate,
	thresholdAmount,
	backButtonOrigin,
	backButtonPathOverride,
	taxRateConfig,
	promotion,
	forcedCountry,
	studentDiscount,
	nudgeSettings,
	dmcc,
}: CheckoutSummaryProps) {
	const { originalAmount } = payment;
	const urlParams = new URLSearchParams(window.location.search);
	const showBackButton = urlParams.get('backButton') !== 'false';
	const productCatalog = appConfig.productCatalog;
	const { currency, currencyKey, countryGroupId } =
		getSupportRegionIdConfig(supportRegionId);
	const productDescription = getProductDescription(productKey, ratePlanKey);
	const ratePlanDetail = productDescription.ratePlans[ratePlanKey] ?? {
		billingPeriod: BillingPeriod.Monthly,
	};
	const isRecurringContribution = productKey === 'Contribution';

	/**
	 * Is It a Contribution? URL queryPrice supplied?
	 *    If queryPrice above ratePlanPrice, in a upgrade to S+ country, invalid amount
	 */
	let isInvalidAmount = false;
	if (isRecurringContribution) {
		const supporterPlusRatePlanPrice =
			productCatalog.SupporterPlus?.ratePlans[ratePlanKey]?.pricing[
				currencyKey
			];
		if (originalAmount < 1) {
			isInvalidAmount = true;
		}
		if (!isContributionsOnlyCountry(countryId)) {
			if (originalAmount >= (supporterPlusRatePlanPrice ?? 0)) {
				isInvalidAmount = true;
			}
		}
	}

	if (isInvalidAmount) {
		return <div>Invalid Amount {originalAmount}</div>;
	}

	const benefitsCheckListData =
		getPrintPlusDigitalBenefits(productKey, ratePlanKey) ??
		getProductBenefitsChecklist(
			productKey,
			landingPageSettings,
			countryGroupId,
		) ??
		getBenefitsChecklist(productDescription.benefits, countryGroupId);

	if (
		ratePlanKey === 'OneYearStudent' &&
		supportRegionId === SupportRegionId.UK
	) {
		benefitsCheckListData.unshift({
			isChecked: true,
			text: ukSpecificAdditionalBenefit.copy,
		});
	}

	const getPaperFulfilmentOption = (
		productKey: ActiveProductKey,
	): PaperFulfilmentOptions | undefined => {
		switch (productKey) {
			case 'HomeDelivery':
			case 'NationalDelivery':
				return 'HomeDelivery';
			case 'SubscriptionCard':
				return 'Collection';
			default:
				return undefined;
		}
	};

	const backButtonPath = buildBackButtonPath(
		productDescription.landingPagePath,
		backButtonPathOverride,
	);

	// We need to force the subdomain to support in case we're on the Observer
	// subdomain which can't serve the subscribe/paper landing page. This is for
	// Sunday paper subs.
	const backUrl =
		backButtonOrigin +
		parameteriseUrl(
			addSourceContextToPath(`/${supportRegionId}${backButtonPath}`),
			promotion?.promoCode,
			getPaperFulfilmentOption(productKey),
		);

	return (
		<Box cssOverrides={shorterBoxMargin}>
			<BoxContents>
				{forcedCountry && productDescription.deliverableTo?.[forcedCountry] && (
					<div role="alert" css={alertStyles}>
						<InfoSummary
							message={`You've changed your delivery country to ${productDescription.deliverableTo[forcedCountry]}.`}
							context={`Your subscription price has been updated to reflect the rates in your new location.`}
						/>
					</div>
				)}
				<ContributionsOrderSummary
					productKey={productKey}
					productLabel={productDescription.label}
					ratePlanKey={ratePlanKey}
					ratePlanLabel={ratePlanDetail.displayName ?? ratePlanDetail.label}
					taxRateConfig={taxRateConfig}
					billingPeriod={ratePlanDetail.billingPeriod}
					payment={payment}
					promotion={promotion}
					currency={currency}
					checkListData={benefitsCheckListData}
					onCheckListToggle={(isOpen) => {
						trackComponentClick(
							`contribution-order-summary-${isOpen ? 'opened' : 'closed'}`,
						);
					}}
					enableCheckList={true}
					startDate={
						isGuardianWeeklyDigitalProduct(productKey, ratePlanKey) ? (
							<GuardianWeeklyDigitalOrderSummaryStartDate
								startDate={formatUserDate(weeklyDeliveryDate)}
							/>
						) : undefined
					}
					tsAndCs={
						!dmcc.isDigitalDmcc ? (
							<OrderSummaryTsAndCs
								productKey={productKey}
								ratePlanKey={ratePlanKey}
								ratePlanDescription={ratePlanDetail.label}
								countryGroupId={countryGroupId}
								thresholdAmount={thresholdAmount}
								promotion={promotion}
								deliveryDate={
									isGuardianWeeklyGiftProduct(productKey, ratePlanKey)
										? weeklyDeliveryDate
										: undefined
								}
							/>
						) : null
					}
					tsAndCsDmcc={
						dmcc.isPrintDmcc ? (
							<OrderSummaryTsAndCsDmcca
								productKey={productKey}
								ratePlanKey={ratePlanKey}
								ratePlanDescription={ratePlanDetail.label}
								weeklyGiftDeliveryDate={weeklyDeliveryDate}
							/>
						) : undefined
					}
					headerButton={
						showBackButton && (
							<BackButton path={backUrl} buttonText={'Change'} />
						)
					}
					studentDiscount={studentDiscount}
					supportRegionId={supportRegionId}
					nudgeSettings={nudgeSettings}
					landingPageSettings={landingPageSettings}
				/>
			</BoxContents>
		</Box>
	);
}
