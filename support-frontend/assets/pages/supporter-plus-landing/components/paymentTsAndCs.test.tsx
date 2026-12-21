import type { CountryGroupId } from '@modules/internationalisation/countryGroup';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import { render, screen } from '@testing-library/react';
import { observerLinks } from 'helpers/legal';
import { parseProductAndRatePlanKeyOnly } from 'helpers/parseProductAndRatePlanKey';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import { useDmccLayout } from 'pages/[countryGroupId]/helpers/useDMCCLayout';
import { PaymentTsAndCs } from './paymentTsAndCs';

// Mocking product deliveryDate
jest.mock('pages/[countryGroupId]/checkout/helpers/firstDeliveryDate', () => ({
	getFirstDeliveryDate: () => 'Sunday, September 21, 2025',
}));

// Mocking FeatureSwitchProvider
jest.mock('contexts/FeatureSwitchesContext', () => ({
	useFeatureSwitches: () => ({
		enableDMCCLayout: false,
	}),
}));

jest.mock('pages/[countryGroupId]/helpers/useDMCCLayout', () => ({
	useDmccLayout: jest.fn(() => ({ isDigitalDmcc: false, isPrintDmcc: false })),
}));

const mockUseDmccLayout = jest.mocked(useDmccLayout);

const oneYearStudentDiscount = {
	amount: 9,
	periodNoun: 'year',
	discountPriceWithCurrency: '£9',
	fullPriceWithCurrency: '£120',
};

describe('Payment Ts&Cs Snapshot comparison', () => {
	const promotionGuardianWeeklyUnitedStatesAnnual: PromoWithCatalogInformation =
		{
			name: '25% off for 12 months',
			description: 'Guardian Weekly Digital United States Annual',
			promoCode: 'ANNUAL25',
			campaignCode: 'TEST_CAMPAIGN',
			appliesTo: {
				productRatePlanIds: [],
				countries: ['US'],
				catalogRatePlans: [],
			},
			startTimestamp: '2025-01-01T00:00:00.000Z',
			endTimestamp: '2026-01-01T00:00:00.000Z',
			discount: { amount: 25, durationMonths: 12 },
			isIntroductoryPricing: false,
		};

	type PaymentProductTestParams = {
		paymentProductKey: ActiveProductKey;
		ratePlanKey: ActiveRatePlanKey;
		countryGroupId: CountryGroupId;
		amount: number;
		amountWithCurrency: string;
	};

	const paymentProductKeys: PaymentProductTestParams[] = [
		{
			paymentProductKey: 'GuardianAdLite',
			ratePlanKey: 'Monthly',
			countryGroupId: 'GBPCountries',
			amount: 5,
			amountWithCurrency: '£5',
		},
		{
			paymentProductKey: 'DigitalSubscription',
			ratePlanKey: 'Monthly',
			countryGroupId: 'GBPCountries',
			amount: 18,
			amountWithCurrency: '£18',
		},
		{
			paymentProductKey: 'DigitalSubscription',
			ratePlanKey: 'Monthly',
			countryGroupId: 'UnitedStates',
			amount: 28,
			amountWithCurrency: '$28',
		},
		{
			paymentProductKey: 'Contribution',
			ratePlanKey: 'Annual',
			countryGroupId: 'AUDCountries',
			amount: 100,
			amountWithCurrency: '$100',
		},
		{
			paymentProductKey: 'SupporterPlus',
			ratePlanKey: 'Monthly',
			countryGroupId: 'GBPCountries',
			amount: 12,
			amountWithCurrency: '£12',
		},
		{
			paymentProductKey: 'SupporterPlus',
			ratePlanKey: 'Monthly',
			countryGroupId: 'UnitedStates',
			amount: 15,
			amountWithCurrency: '$15',
		},
		{
			paymentProductKey: 'SupporterPlus',
			ratePlanKey: 'OneYearStudent',
			countryGroupId: 'GBPCountries',
			amount: 9,
			amountWithCurrency: '£9',
		},
		{
			paymentProductKey: 'HomeDelivery',
			ratePlanKey: 'EverydayPlus',
			countryGroupId: 'GBPCountries',
			amount: 83.99,
			amountWithCurrency: '£83.99',
		},
		{
			paymentProductKey: 'NationalDelivery',
			ratePlanKey: 'EverydayPlus',
			countryGroupId: 'GBPCountries',
			amount: 83.99,
			amountWithCurrency: '£83.99',
		},
		{
			paymentProductKey: 'SubscriptionCard',
			ratePlanKey: 'EverydayPlus',
			countryGroupId: 'GBPCountries',
			amount: 69.99,
			amountWithCurrency: '£69.99',
		},
		{
			paymentProductKey: 'GuardianWeeklyDomestic',
			ratePlanKey: 'MonthlyPlus',
			countryGroupId: 'GBPCountries',
			amount: 16.5,
			amountWithCurrency: '£16.5',
		},
		{
			paymentProductKey: 'GuardianWeeklyRestOfWorld',
			ratePlanKey: 'AnnualPlus',
			countryGroupId: 'International',
			amount: 432,
			amountWithCurrency: '$432',
		},
	];

	it.each(paymentProductKeys)(
		`paymentTs&Cs render Product:$paymentProductKey Period:$ratePlanKey Region:$countryGroupId Amount:$amountWithCurrency`,
		({ paymentProductKey, ratePlanKey, countryGroupId, amount }) => {
			const promo: PromoWithCatalogInformation | undefined =
				paymentProductKey === 'GuardianWeeklyRestOfWorld' &&
				ratePlanKey === 'AnnualPlus' &&
				countryGroupId === 'UnitedStates'
					? promotionGuardianWeeklyUnitedStatesAnnual
					: undefined;
			const { container } = render(
				<PaymentTsAndCs
					productAndRatePlan={parseProductAndRatePlanKeyOnly(
						paymentProductKey,
						ratePlanKey,
					)}
					countryGroupId={countryGroupId}
					thresholdAmount={amount}
					studentDiscount={
						paymentProductKey === 'SupporterPlus' &&
						ratePlanKey === 'OneYearStudent'
							? oneYearStudentDiscount
							: undefined
					}
					promotion={promo}
				/>,
			);
			expect(container.textContent).toMatchSnapshot();
		},
	);
});

describe('Payment Ts&Cs for Observer', () => {
	afterEach(() =>
		mockUseDmccLayout.mockReturnValue({
			isDigitalDmcc: false,
			isPrintDmcc: false,
		}),
	);
	const renderObserver = () =>
		render(
			<PaymentTsAndCs
				productAndRatePlan={parseProductAndRatePlanKeyOnly(
					'SubscriptionCard',
					'Sunday',
				)}
				countryGroupId="GBPCountries"
			/>,
		);

	it('renders the DMCCA Observer copy when the print DMCC layout is on', () => {
		mockUseDmccLayout.mockReturnValue({
			isDigitalDmcc: false,
			isPrintDmcc: true,
		});
		const { container } = renderObserver();
		expect(container.textContent).toBe(
			"The Observer is owned by Tortoise Media Ltd., registered at: The Harley Building, 77-79 New Cavendish Street, London, England, W1W 6XB. By proceeding, you agree to Tortoise Media's Terms & Conditions and to a subscription that renews automatically each month until you cancel. We will share your contact and subscription details with our fulfilment partners to provide your subscription card. To find out what personal data Tortoise Media will collect and how it will be used, please see Tortoise Media's Privacy Policy. Please email subscribers@observer.co.uk if you have any questions or complaints.",
		);
		expect(
			screen.getByRole('link', { name: 'Terms & Conditions' }),
		).toHaveAttribute('href', observerLinks.TERMS);
		expect(
			screen.getByRole('link', { name: 'Privacy Policy' }),
		).toHaveAttribute('href', observerLinks.PRIVACY);
		expect(
			screen.getByRole('link', { name: 'subscribers@observer.co.uk' }),
		).toHaveAttribute('href', observerLinks.SUBSCRIBERS_EMAIL);
	});

	it('renders the existing Observer copy when the print DMCC layout is off', () => {
		const { container } = renderObserver();
		expect(container.textContent).toContain(
			'The Observer is owned by Tortoise Media. By proceeding',
		);
		expect(container.textContent).not.toContain('Harley Building');
	});
});
