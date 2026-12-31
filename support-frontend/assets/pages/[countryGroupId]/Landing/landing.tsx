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
import type { CountryGroupSwitcherProps } from 'components/countryGroupSwitcher/countryGroupSwitcher';
import CountryGroupSwitcher from 'components/countryGroupSwitcher/countryGroupSwitcher';
import { CountrySwitcherContainer } from 'components/headers/simpleHeader/countrySwitcherContainer';
import { Header } from 'components/headers/simpleHeader/simpleHeader';
import { PageScaffold } from 'components/page/pageScaffold';
import { USSupportAnotherWay } from 'components/supportAnotherWay/usSupportAnotherWay';
import { isContributionsOnlyCountry } from 'helpers/contributions';
import type { LandingPageVariant } from 'helpers/globalsAndSwitches/landingPageSettings';
import { Country } from 'helpers/internationalisation/classes/country';
import { getProductAndRatePlanFromQuery } from 'helpers/parseProductAndRatePlanKey';
import { getProductLabel } from 'helpers/productCatalog';
import { buildThreeTierCardPromoTerms } from 'helpers/productPrice/promotions';
import CurrentMaxRatesByCountry from 'pages/[countryGroupId]/helpers/CurrentMaxRatesByCountry';
import { ContributionsOnlyLanding } from 'pages/supporter-plus-landing/twoStepPages/contributionsOnlyLanding';
import { getSupportRegionIdConfig } from 'pages/supportRegionConfig';
import { landingConfig } from './components/LandingConfig';
import { LandingFooter } from './components/landingFooter';
import LandingHeader from './components/LandingHeader';
import { LandingTsAndCs } from './components/landingTsAndCs';
import { getLandingPrice } from './helpers/getLandingPrice';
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
	const { countryGroupId } = getSupportRegionIdConfig(supportRegionId);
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
	if (!eligibleForProducts) {
		return <ContributionsOnlyLanding supportRegionId={supportRegionId} />;
	}

	const priceDetails = getLandingPrice({
		supportRegionId,
		productKey,
		ratePlanKey,
		ratePlan,
		promotion,
	});
	const { discountSummaryCopy } = priceDetails;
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
				priceDetails={priceDetails}
				promotion={promotion}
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
}
