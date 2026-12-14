import { css } from '@emotion/react';
import { space } from '@guardian/source/foundations';
import type { CountryGroupId } from '@modules/internationalisation/countryGroup';
import { StripeDisclaimer } from 'components/stripe/stripeDisclaimer';
import {
	contributionsTermsLinks,
	digitalPlusTermsLink,
	guardianAdLiteTermsLink,
	guardianWeeklyTermsLink,
	paperTermsLink,
	privacyLink,
	supporterPlusTermsLink,
} from 'helpers/legal';
import { getProductLabel } from 'helpers/productCatalog';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { getHelpCentreUrl } from 'helpers/urls/externalLinks';
import { useDmccLayout } from 'pages/[countryGroupId]/helpers/useDMCCLayout';
import { isGuardianWeeklyGiftProduct } from 'pages/supporter-plus-thank-you/components/thankYouHeader/utils/productMatchers';
import { textLink } from '../../../helpers/utilities/textLink';

const marginTop = css`
	margin-top: ${space[1]}px;
`;

const getContributionTermsLink = (
	countryGroupId: CountryGroupId,
	isDigitalDmcc?: boolean,
) => {
	const dmccContributionTermsLink =
		'https://www.theguardian.com/info/contribution-policy';
	return isDigitalDmcc
		? dmccContributionTermsLink
		: contributionsTermsLinks[countryGroupId];
};
const getTextLink = (
	countryGroupId: CountryGroupId,
	isDigitalDmcc?: boolean,
) => {
	return textLink(
		isDigitalDmcc ? 'Contribution Policy' : 'Terms and Conditions',
		getContributionTermsLink(countryGroupId, isDigitalDmcc),
	);
};

interface FooterTsAndCsProps {
	productKey: ActiveProductKey;
	countryGroupId: CountryGroupId;
	ratePlanKey: ActiveRatePlanKey;
}
export function FooterTsAndCs({
	productKey,
	countryGroupId,
	ratePlanKey,
}: FooterTsAndCsProps) {
	const { isDigitalDmcc, isPrintDmcc } = useDmccLayout(productKey, ratePlanKey);
	const getProductNameSummary = (): string => {
		switch (productKey) {
			case 'GuardianAdLite':
				return `the ${getProductLabel(productKey)}`;
			default:
				return 'our';
		}
	};

	const getProductTerms = (): JSX.Element => {
		switch (productKey) {
			case 'Contribution':
				return getTextLink(countryGroupId, isDigitalDmcc);
			case 'GuardianAdLite':
				return textLink('Terms', guardianAdLiteTermsLink);
			case 'DigitalSubscription':
				return textLink('Terms and Conditions', digitalPlusTermsLink);
			case 'SupporterPlus':
				return textLink('Terms and Conditions', supporterPlusTermsLink);
			case 'HomeDelivery':
			case 'NationalDelivery':
			case 'SubscriptionCard':
				return textLink('Terms and Conditions', paperTermsLink);
			case 'GuardianWeeklyDomestic':
			case 'GuardianWeeklyRestOfWorld':
				return textLink('Terms and Conditions', guardianWeeklyTermsLink);
			default:
				return getTextLink(countryGroupId);
		}
	};

	const weeklyGiftTerms = (
		<>
			This subscription does not auto-renew. If you cancel within 14 days of
			sign-up, you’ll receive a full refund. To cancel within 14 days of sign-up
			and receive a refund contact{' '}
			{textLink('Customer Service', getHelpCentreUrl())}.
		</>
	);
	const isWeeklyGift = isGuardianWeeklyGiftProduct(productKey, ratePlanKey);

	const personalData = (
		<p css={marginTop}>
			To find out what personal data we collect and how we use it, please visit
			our {textLink('Privacy Policy', privacyLink)}.
		</p>
	);
	const personalDataDmccPrint = (
		<p css={marginTop}>
			We will share your contact and subscription details with our fulfilment
			partners. To find out what personal data we collect and how we use it,
			please visit our {textLink('Privacy Policy', privacyLink)}.
		</p>
	);

	return (
		<div css={marginTop}>
			By proceeding, you are agreeing to {getProductNameSummary()}{' '}
			{getProductTerms()}. {!isPrintDmcc && isWeeklyGift && weeklyGiftTerms}
			{isPrintDmcc ? personalDataDmccPrint : personalData}
			<p css={marginTop}>
				<StripeDisclaimer />
			</p>
		</div>
	);
}
