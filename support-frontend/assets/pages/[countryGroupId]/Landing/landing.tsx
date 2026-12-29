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
import type { PageParticipationsResultWithFallback } from 'helpers/abTests/pageParticipations';
import { isContributionsOnlyCountry } from 'helpers/contributions';
import type { LandingPageVariant } from 'helpers/globalsAndSwitches/landingPageSettings';
import { Country } from 'helpers/internationalisation/classes/country';
import { ContributionsOnlyLanding } from 'pages/supporter-plus-landing/twoStepPages/contributionsOnlyLanding';
import { getSupportRegionIdConfig } from 'pages/supportRegionConfig';
import { LandingTsAndCs } from './components/landingTsAndCs';

type Props = {
	supportRegionId: SupportRegionId;
	landingPageSettings: PageParticipationsResultWithFallback<LandingPageVariant>;
};

const countryId: CountryCode = Country.detect();

export function LandingPage({ supportRegionId }: Props) {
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
	// TODO: it is a placeholder, needs to be replaced with actual Terms and Conditions content
	const tsAndCsItem = (
		<div>
			* All-access digital offer is £6/month for X months, then £X/month
			afterwards unless you cancel. Offer only available to new subscribers who
			do not have an existing subscription with the Guardian. Offer starts on
			the Xst/th/rd January and ends on the Xst/th/rd January 2027.
		</div>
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
				<LandingTsAndCs tsAndCsItem={tsAndCsItem} />
			</PageScaffold>
		);
	} else {
		return <ContributionsOnlyLanding supportRegionId={supportRegionId} />;
	}
}
