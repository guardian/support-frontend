import { render, screen } from '@testing-library/react';
import { observerLinks, preContractLinks } from 'helpers/legal';
import PreContractLink, {
	getPreContractLinkByProduct,
} from './preContractLink';

describe('getPreContractLinkByProduct', () => {
	it.each([
		['SupporterPlus', 'Monthly', preContractLinks.ALL_ACCESS_DIGITAL],
		['SupporterPlus', 'OneYearStudent', undefined],
		['DigitalSubscription', 'Annual', preContractLinks.DIGITAL_PLUS],
		['GuardianAdLite', 'Monthly', preContractLinks.GUARDIAN_AD_LITE],
		['HomeDelivery', 'EverydayPlus', preContractLinks.NEWSPAPER],
		['HomeDelivery', 'SundayPlus', preContractLinks.NEWSPAPER],
		['NationalDelivery', 'SixdayPlus', preContractLinks.NEWSPAPER],
		['SubscriptionCard', 'SaturdayPlus', preContractLinks.NEWSPAPER],
		['SubscriptionCard', 'SundayPlus', preContractLinks.NEWSPAPER],
		['GuardianWeeklyDomestic', 'AnnualPlus', preContractLinks.GUARDIAN_WEEKLY],
		['GuardianWeeklyDomestic', 'OneYearGift', undefined],
		['GuardianWeeklyDomestic', 'ThreeMonthGift', undefined],
		['GuardianWeeklyRestOfWorld', 'AnnualPlus', undefined],

		['Contribution', 'Monthly', undefined],
		['OneTimeContribution', 'OneTime', undefined],
	] as const)(
		'returns the pre-contract link for %s %s',
		(productKey, ratePlanKey, link) => {
			expect(getPreContractLinkByProduct(productKey, ratePlanKey)).toBe(link);
		},
	);

	it.each(['HomeDelivery', 'SubscriptionCard'] as const)(
		'returns the Observer pre-contract link for %s Sunday',
		(productKey) => {
			expect(getPreContractLinkByProduct(productKey, 'Sunday')).toBe(
				observerLinks.PRE_CONTRACT,
			);
		},
	);
});

describe('PreContractLink', () => {
	it('renders the Guardian wording and product link', () => {
		const { container } = render(
			<PreContractLink
				productKey="GuardianWeeklyDomestic"
				ratePlanKey="AnnualPlus"
			/>,
		);
		expect(container.textContent).toBe(
			'For more important information about your subscription click here.',
		);
		expect(screen.getByRole('link', { name: 'here' })).toHaveAttribute(
			'href',
			preContractLinks.GUARDIAN_WEEKLY,
		);
	});

	it('renders the Observer wording and link for an Observer rate plan', () => {
		const { container } = render(
			<PreContractLink productKey="SubscriptionCard" ratePlanKey="Sunday" />,
		);
		expect(container.textContent).toBe(
			'See more details about your subscription in your full pre-contract information here.',
		);
		expect(screen.getByRole('link', { name: 'here' })).toHaveAttribute(
			'href',
			observerLinks.PRE_CONTRACT,
		);
	});

	it('renders nothing when the product has no pre-contract link', () => {
		const { container } = render(
			<PreContractLink productKey="Contribution" ratePlanKey="Monthly" />,
		);
		expect(container).toBeEmptyDOMElement();
	});
});
