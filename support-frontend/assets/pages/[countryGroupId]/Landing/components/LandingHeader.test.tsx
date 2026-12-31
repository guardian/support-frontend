import { SupportRegionId } from '@modules/internationalisation/countryGroup';
import type { PromoWithCatalogInformation } from '@modules/promotions/v2/schema';
import { render, screen } from '@testing-library/react';
import LandingHeader from './LandingHeader';

jest.mock('components/gridPicture/gridPicture', () => () => null);

const landingPageVariant = {
	name: 'test',
	copy: { heading: '', subheading: '' },
	products: {},
};
const promotion: PromoWithCatalogInformation = {
	promoCode: 'INTRO_OFFER',
	name: 'Intro offer',
	campaignCode: 'TEST',
	appliesTo: {
		productRatePlanIds: [],
		countries: ['GB'],
		catalogRatePlans: [
			{ productKey: 'SupporterPlus', productRatePlanKey: 'Monthly' },
		],
	},
	startTimestamp: '2026-01-01T00:00:00.000Z',
	discount: { amount: 50, durationMonths: 3 },
};

const props = {
	supportRegionId: SupportRegionId.UK,
	productKey: 'SupporterPlus' as const,
	ratePlanKey: 'Monthly' as const,
	priceDetails: {
		fullPriceWithCurrency: '£12',
		discountPriceWithCurrency: undefined,
		periodNoun: 'month',
		discountSummaryCopy: undefined,
	},
	landingPageVariant,
	headingCopy: 'Heading',
	subheadingCopy: 'Subheading',
	heroImagePrefix: 'test',
};

describe('LandingHeader', () => {
	it('shows the discounted price and passes the offer to checkout', () => {
		const { container } = render(
			<LandingHeader
				{...props}
				promotion={promotion}
				priceDetails={{
					fullPriceWithCurrency: '£12',
					discountPriceWithCurrency: '£6',
					periodNoun: 'month',
					discountSummaryCopy: '£6/month for 3 months, then £12/month',
				}}
			/>,
		);

		expect(
			screen.getByText('£6/month for 3 months, then £12/month*'),
		).toBeInTheDocument();
		expect(screen.getByText('Limited time offer')).toBeInTheDocument();
		expect(
			screen.getByText('£6/month for 3 months, then £12/month*').closest('p'),
		).toContainElement(screen.getByTestId('original-price'));
		expect(container.querySelector('p p')).not.toBeInTheDocument();
		expect(screen.getByTestId('original-price')).toHaveTextContent('£12/month');
		expect(screen.getByTestId('cta-button')).toHaveAttribute(
			'href',
			'/uk/checkout?product=SupporterPlus&ratePlan=Monthly&backButton=false&promoCode=INTRO_OFFER',
		);
	});

	it('shows the full price when there is no promotion', () => {
		render(<LandingHeader {...props} />);

		expect(screen.queryByTestId('original-price')).not.toBeInTheDocument();
		expect(screen.getByTestId('cta-button')).toHaveAttribute(
			'href',
			'/uk/checkout?product=SupporterPlus&ratePlan=Monthly&backButton=false',
		);
		expect(screen.queryByText('Limited time offer')).not.toBeInTheDocument();
	});
});
