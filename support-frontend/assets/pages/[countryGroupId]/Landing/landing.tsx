import type { CountryCode } from '@modules/internationalisation/country';
import {
	AUDCountries,
	Canada,
	EURCountries,
	GBPCountries,
	International,
	NZDCountries,
	type SupportRegionId,
	UnitedStates,
} from '@modules/internationalisation/countryGroup';
import { getCurrencyByCode } from '@modules/internationalisation/currency';
import { BillingPeriod } from '@modules/product/billingPeriod';
import type { CountryGroupSwitcherProps } from 'components/countryGroupSwitcher/countryGroupSwitcher';
import CountryGroupSwitcher from 'components/countryGroupSwitcher/countryGroupSwitcher';
import CurrentMaxRatesByCountry from 'components/currentMaxRatesByCountry/CurrentMaxRatesByCountry';
import { CountrySwitcherContainer } from 'components/headers/simpleHeader/countrySwitcherContainer';
import { Header } from 'components/headers/simpleHeader/simpleHeader';
import { PageScaffold } from 'components/page/pageScaffold';
import { USSupportAnotherWay } from 'components/supportAnotherWay/usSupportAnotherWay';
import { isContributionsOnlyCountry } from 'helpers/contributions';
import { simpleFormatAmount } from 'helpers/forms/checkouts';
import type { LandingPageVariant } from 'helpers/globalsAndSwitches/landingPageSettings';
import { Country } from 'helpers/internationalisation/classes/country';
import { getProductAndRatePlanFromQuery } from 'helpers/parseProductAndRatePlanKey';
import { getProductLabel } from 'helpers/productCatalog';
import {
	getBillingPeriodNoun,
	toRegularBillingPeriod,
} from 'helpers/productPrice/billingPeriods';
import {
	getPromotionDiscountedPeriods,
	getPromotionDiscountedPrice,
} from 'helpers/productPrice/promotionPricing';
import { buildThreeTierCardPromoTerms } from 'helpers/productPrice/promotions';
import { ContributionsOnlyLanding } from 'pages/supporter-plus-landing/twoStepPages/contributionsOnlyLanding';
import { getSupportRegionIdConfig } from 'pages/supportRegionConfig';
import { landingConfig } from './components/LandingConfig';
import { LandingFooter } from './components/landingFooter';
import LandingHeader from './components/LandingHeader';
import { LandingTsAndCs } from './components/landingTsAndCs';
import { getLandingPromotion } from './helpers/getLandingPromotion';

type Props = {
	supportRegionId: SupportRegionId;
	landingPageVariant: LandingPageVariant;
};

const countryId: CountryCode = Country.detect();

export function LandingPage({ supportRegionId, landingPageVariant }: Props) {
	const urlSearchParams = new URLSearchParams(window.location.search);
	const { productAndRatePlan, ratePlan } = getProductAndRatePlanFromQuery(
		urlSearchParams,
		'Monthly',
	);
	const { productKey, ratePlanKey } = productAndRatePlan;
	const eligibleForProducts = !isContributionsOnlyCountry(countryId);
	const { countryGroupId, currencyKey } =
		getSupportRegionIdConfig(supportRegionId);
	const countrySwitcherProps: CountryGroupSwitcherProps = {
		countryGroupIds: [
			GBPCountries,
			UnitedStates,
			AUDCountries,
			EURCountries,
			NZDCountries,
			Canada,
			International,
		],
		selectedCountryGroup: countryGroupId,
		subPath: '/landing',
	};
	const { promoCodes, ...landingHeaderConfig } = landingConfig;
	const promotion = getLandingPromotion(
		promoCodes,
		countryId,
		productAndRatePlan,
	);
	const price = ratePlan.pricing[currencyKey];
	const currency = getCurrencyByCode(currencyKey);
	const billingPeriod =
		toRegularBillingPeriod(ratePlan.billingPeriod) ?? BillingPeriod.Monthly;
	const periodNoun = getBillingPeriodNoun(billingPeriod);
	const discountedPrice =
		promotion && price !== undefined
			? getPromotionDiscountedPrice(promotion, price, billingPeriod)
			: undefined;
	const discountPriceWithCurrency =
		discountedPrice !== undefined &&
		price !== undefined &&
		discountedPrice !== price
			? simpleFormatAmount(currency, discountedPrice)
			: undefined;
	const discountedPeriods = promotion
		? getPromotionDiscountedPeriods(promotion, billingPeriod)
		: 0;
	const promoDuration = discountedPeriods
		? discountedPeriods === 1
			? `the first ${periodNoun}`
			: `${discountedPeriods} ${periodNoun}s`
		: undefined;
	const discountSummaryCopy =
		discountPriceWithCurrency && promoDuration && price !== undefined
			? `${discountPriceWithCurrency}/${periodNoun} for ${promoDuration}, then ${simpleFormatAmount(
					currency,
					price,
			  )}/${periodNoun}`
			: undefined;
	const tsAndCsText =
		promotion && discountSummaryCopy
			? buildThreeTierCardPromoTerms(
					'*',
					getProductLabel(productKey),
					discountSummaryCopy,
					promotion,
			  )
			: undefined;
	const hasCurrentMaxRates =
		(countryGroupId === UnitedStates ||
			countryGroupId === Canada ||
			countryGroupId === AUDCountries) &&
		(productKey === 'SupporterPlus' || productKey === 'DigitalSubscription');
	const tsAndCsItem =
		hasCurrentMaxRates || tsAndCsText ? (
			<div>
				<CurrentMaxRatesByCountry
					countryGroupId={countryGroupId}
					productKey={productKey}
				/>
				{tsAndCsText && <p>{tsAndCsText}</p>}
			</div>
		) : undefined;

	if (eligibleForProducts) {
		return (
			<PageScaffold
				header={
					<>
						<Header>
							<CountrySwitcherContainer>
								<CountryGroupSwitcher {...countrySwitcherProps} />
							</CountrySwitcherContainer>
						</Header>
					</>
				}
				footer={<LandingFooter />}
			>
				<LandingHeader
					supportRegionId={supportRegionId}
					landingPageVariant={landingPageVariant}
					productKey={productKey}
					ratePlanKey={ratePlanKey}
					ratePlan={ratePlan}
					promotion={promotion}
					discountSummaryCopy={discountSummaryCopy}
					{...landingHeaderConfig}
				/>
				{countryGroupId === UnitedStates && <USSupportAnotherWay />}
				{tsAndCsItem && (
					<LandingTsAndCs
						tsAndCsItem={tsAndCsItem}
						topBorder={countryGroupId !== UnitedStates}
					/>
				)}
			</PageScaffold>
		);
	} else {
		return <ContributionsOnlyLanding supportRegionId={supportRegionId} />;
	}
}
