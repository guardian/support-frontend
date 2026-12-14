import { css } from '@emotion/react';
import { neutral, space } from '@guardian/source/foundations';
import { observerLinks, preContractLinks } from 'helpers/legal';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { isObserverProduct } from 'pages/supporter-plus-thank-you/components/thankYouHeader/utils/productMatchers';

const preContractLinkStyle = css`
	border-top: 1px solid ${neutral[73]};
	padding-top: ${space[2]}px;
`;

const preContractLinkByProduct = {
	SupporterPlus: preContractLinks.ALL_ACCESS_DIGITAL,
	DigitalSubscription: preContractLinks.DIGITAL_PLUS,
	GuardianAdLite: preContractLinks.GUARDIAN_AD_LITE,
	HomeDelivery: preContractLinks.NEWSPAPER,
	NationalDelivery: preContractLinks.NEWSPAPER,
	SubscriptionCard: preContractLinks.NEWSPAPER,
	GuardianWeeklyDomestic: preContractLinks.GUARDIAN_WEEKLY,
	GuardianWeeklyRestOfWorld: undefined,
	Contribution: undefined,
	OneTimeContribution: undefined,
	Patron: undefined,
} satisfies Record<ActiveProductKey, string | undefined>;

export function getPreContractLinkByProduct(
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): string | undefined {
	if (
		ratePlanKey === 'OneYearStudent' ||
		ratePlanKey === 'OneYearGift' ||
		ratePlanKey === 'ThreeMonthGift'
	) {
		return undefined;
	}

	return isObserverProduct(productKey, ratePlanKey)
		? observerLinks.PRE_CONTRACT
		: preContractLinkByProduct[productKey];
}

export default function PreContractLink({
	productKey,
	ratePlanKey,
}: {
	productKey: ActiveProductKey;
	ratePlanKey: ActiveRatePlanKey;
}): JSX.Element | null {
	const isObserver = isObserverProduct(productKey, ratePlanKey);
	const preContractLink = getPreContractLinkByProduct(productKey, ratePlanKey);

	if (!preContractLink) {
		return null;
	}

	const link = (
		<a href={preContractLink} target="_blank" rel="noopener noreferrer">
			here
		</a>
	);

	return (
		<p css={preContractLinkStyle}>
			{isObserver ? (
				<>
					See more details about your subscription in your full pre-contract
					information {link}.
				</>
			) : (
				<>
					For more <strong>important information</strong> about your
					subscription click {link}.
				</>
			)}
		</p>
	);
}
