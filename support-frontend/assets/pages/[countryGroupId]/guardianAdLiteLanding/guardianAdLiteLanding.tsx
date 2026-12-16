import { GBPCountries } from '@modules/internationalisation/countryGroup';
import type { SupportRegionId } from '@modules/internationalisation/countryGroup';
import type { CountryGroupSwitcherProps } from 'components/countryGroupSwitcher/countryGroupSwitcher';
import { toSafeReturnUrl } from 'helpers/landingPage/toSafeReturnUrl';
import { getUser } from 'helpers/user/user';
import { getSupportRegionIdConfig } from '../../supportRegionConfig';
import {
	getReturnAddress,
	setReturnAddress,
} from '../checkout/helpers/sessionStorage';
import { AccordionFAQ } from '../components/accordionFAQ';
import { LandingPageLayout } from '../components/landingPageLayout';
import { HeaderCards } from './components/headerCards';
import { PosterComponent } from './components/posterComponent';
import { adLiteFAQs } from './helpers/adLiteFAQs';

type GuardianAdLiteLandingProps = {
	supportRegionId: SupportRegionId;
};

export function GuardianAdLiteLanding({
	supportRegionId,
}: GuardianAdLiteLandingProps): JSX.Element {
	const user = getUser();
	const { countryGroupId } = getSupportRegionIdConfig(supportRegionId);
	const countrySwitcherProps: CountryGroupSwitcherProps = {
		countryGroupIds: [GBPCountries],
		selectedCountryGroup: countryGroupId,
		subPath: '/guardian-ad-lite',
	}; // hidden initially, will display with more regions

	const returnAddress = toSafeReturnUrl(
		new URLSearchParams(window.location.search).get('returnAddress'),
	);

	if (returnAddress) {
		setReturnAddress({ link: returnAddress });
	}

	return (
		<LandingPageLayout countrySwitcherProps={countrySwitcherProps}>
			<HeaderCards
				supportRegionId={supportRegionId}
				returnLink={getReturnAddress()}
				isSignedIn={user.isSignedIn}
			/>
			<PosterComponent />
			<AccordionFAQ faqItems={adLiteFAQs} />
		</LandingPageLayout>
	);
}
