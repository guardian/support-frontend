import {
	FooterLinks,
	FooterWithContents,
} from '@guardian/source-development-kitchen/react-components';
import type { CountryCode } from '@modules/internationalisation/country';
import type { SupportRegionId } from '@modules/internationalisation/countryGroup';
import {
	AUDCountries,
	Canada,
	EURCountries,
	GBPCountries,
	International,
	NZDCountries,
	UnitedStates,
} from '@modules/internationalisation/countryGroup';
import type { CountryGroupSwitcherProps } from 'components/countryGroupSwitcher/countryGroupSwitcher';
import CountryGroupSwitcher from 'components/countryGroupSwitcher/countryGroupSwitcher';
import { CountrySwitcherContainer } from 'components/headers/simpleHeader/countrySwitcherContainer';
import { Header } from 'components/headers/simpleHeader/simpleHeader';
import { PageScaffold } from 'components/page/pageScaffold';
import { isContributionsOnlyCountry } from 'helpers/contributions';
import type { LandingPageVariant } from 'helpers/globalsAndSwitches/landingPageSettings';
import { Country } from 'helpers/internationalisation/classes/country';
import { getProductAndRatePlanFromQuery } from 'helpers/parseProductAndRatePlanKey';
import { ContributionsOnlyLanding } from 'pages/supporter-plus-landing/twoStepPages/contributionsOnlyLanding';
import { getSupportRegionIdConfig } from 'pages/supportRegionConfig';
import { landingConfig } from './components/LandingConfig';
import LandingHeader from './components/LandingHeader';
import { LandingTsAndCs } from './components/LandingTsAndCs';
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
	const { tsAndCsItem, promoCodes, ...landingHeaderConfig } = landingConfig;
	const promotion = getLandingPromotion(
		promoCodes,
		countryId,
		productAndRatePlan,
	);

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
				footer={
					<FooterWithContents>
						<FooterLinks />
					</FooterWithContents>
				}
			>
				<LandingHeader
					supportRegionId={supportRegionId}
					landingPageVariant={landingPageVariant}
					productKey={productKey}
					ratePlanKey={ratePlanKey}
					ratePlan={ratePlan}
					promotion={promotion}
					{...landingHeaderConfig}
				/>
				<LandingTsAndCs tsAndCsItem={tsAndCsItem} />
			</PageScaffold>
		);
	} else {
		return <ContributionsOnlyLanding supportRegionId={supportRegionId} />;
	}
}
