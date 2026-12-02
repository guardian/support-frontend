import { SupportRegionId } from '@guardian/support-service-lambdas/modules/internationalisation/src/countryGroup';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import type { ThankYouModuleType } from 'components/thankYou/thankYouModule';
import { TEST_ID_PREFIX } from 'components/thankYou/thankYouModule';
import type * as QuantumMetric from 'helpers/tracking/quantumMetric';
import {
	sendEventCheckoutValue,
	sendEventContributionCheckoutConversion,
} from 'helpers/tracking/quantumMetric';
import * as userModule from 'helpers/user/user';
import { fallBackLandingPageSelection } from '../../../../helpers/abTests/landingPageAbTests';
import {
	type CheckoutComponentProps,
	ThankYouComponent,
} from '../thankYouComponent';

jest.mock('pages/aus-moment-map/hooks/useWindowWidth', () => ({
	useWindowWidth: () => ({
		windowWidthIsGreaterThan: () => true,
	}),
}));
jest.mock('../../checkout/helpers/sessionStorage', () => ({
	getReturnAddress: () => 'adress',
}));

jest.mock('helpers/tracking/quantumMetric', () => ({
	...jest.requireActual<typeof QuantumMetric>('helpers/tracking/quantumMetric'),
	sendEventCheckoutValue: jest.fn(),
	sendEventContributionCheckoutConversion: jest.fn(),
}));

const defaultProps: CheckoutComponentProps = {
	supportRegionId: SupportRegionId.UK,
	csrf: { token: 'token' },
	payment: {
		originalAmount: 12,
		finalAmount: 12,
	},
	identityUserType: 'current',
	order: {
		firstName: 'Reader',
		email: 'reader@example.com',
		paymentMethod: 'Stripe',
		status: 'success',
	},
	landingPageSettings: fallBackLandingPageSelection,
};

function testComponent(
	props: Partial<CheckoutComponentProps>,
	thankYouModules: ThankYouModuleType[],
) {
	const { container } = render(
		<ThankYouComponent {...defaultProps} {...props} />,
	);
	const thankYouNodes = container.querySelectorAll(
		`[data-testid^="${TEST_ID_PREFIX}-"]`,
	);

	thankYouModules.forEach((tyModule) => {
		const testId = `${TEST_ID_PREFIX}-${tyModule}`;
		expect(screen.getByTestId(testId)).toBeInTheDocument();
	});
	expect(thankYouNodes).toHaveLength(thankYouModules.length);
}

describe('thankYouComponent', () => {
	it('sends the Quantum Metric conversion only once after the order is confirmed', () => {
		jest.mocked(sendEventCheckoutValue).mockClear();
		jest.mocked(sendEventContributionCheckoutConversion).mockClear();
		const renderOrder = (status: 'pending' | 'success') => (
			<ThankYouComponent
				{...defaultProps}
				productKey="Contribution"
				ratePlanKey="Monthly"
				order={{
					firstName: 'Reader',
					email: 'reader@example.com',
					paymentMethod: 'Stripe',
					status,
				}}
				payment={{ ...defaultProps.payment }}
			/>
		);
		const { rerender } = render(renderOrder('pending'));
		expect(sendEventCheckoutValue).not.toHaveBeenCalled();
		expect(sendEventContributionCheckoutConversion).not.toHaveBeenCalled();

		rerender(renderOrder('success'));
		rerender(renderOrder('success'));
		expect(sendEventCheckoutValue).toHaveBeenCalledTimes(1);
		expect(sendEventContributionCheckoutConversion).toHaveBeenCalledTimes(1);
	});

	describe('if Guest user', () => {
		it('should display the correct thankyou cards for One time contribution', () => {
			testComponent({ identityUserType: 'new' }, [
				'feedback',
				'signUp',
				'supportReminder',
				'socialShare',
			]);
		});

		it('should display the correct thankyou cards for Recurring Contribution', () => {
			testComponent(
				{
					productKey: 'Contribution',
					ratePlanKey: 'Monthly',
					identityUserType: 'new',
				},
				['signUp', 'socialShare'],
			);
		});

		it('should display the correct thankyou cards for GuardianWeeklyDomestic', () => {
			testComponent(
				{
					productKey: 'GuardianWeeklyDomestic',
					ratePlanKey: 'MonthlyPlus',
					identityUserType: 'new',
				},
				[
					'signUp',
					'whatNext',
					'appDownloadEditions',
					'newspaperArchiveBenefit',
				],
			);
		});

		it('should display the correct thankyou cards for GuardianWeeklyDomestic gift', () => {
			testComponent(
				{
					productKey: 'GuardianWeeklyDomestic',
					ratePlanKey: 'ThreeMonthGift',
					identityUserType: 'new',
				},
				['signUp', 'whatNext'],
			);
		});

		it('should display the correct thankyou cards for HomeDelivery', () => {
			testComponent(
				{
					productKey: 'HomeDelivery',
					ratePlanKey: 'EverydayPlus',
					identityUserType: 'new',
				},
				[
					'signUp',
					'whatNext',
					'appDownloadEditions',
					'newspaperArchiveBenefit',
				],
			);
		});

		it('should display the correct thankyou cards for SubscriptionCard', () => {
			testComponent(
				{
					productKey: 'SubscriptionCard',
					ratePlanKey: 'EverydayPlus',
					identityUserType: 'new',
				},
				[
					'signUp',
					'whatNext',
					'appDownloadEditions',
					'newspaperArchiveBenefit',
				],
			);
		});

		it('should display the correct thankyou cards for Observer', () => {
			testComponent(
				{
					productKey: 'SubscriptionCard',
					ratePlanKey: 'Sunday',
					identityUserType: 'new',
				},
				['signUp', 'whatNext'],
			);
		});
	});

	describe('if signedIn user', () => {
		const getUserSpy = jest.spyOn(userModule, 'getUser');

		beforeEach(() => {
			getUserSpy.mockImplementation(() => ({ isSignedIn: true }));
		});

		afterAll(() => {
			getUserSpy.mockRestore();
		});

		it('should display the correct thankyou cards for One time contribution', () => {
			testComponent({}, ['feedback', 'supportReminder', 'socialShare']);
		});

		it('should display the correct thankyou cards for Recurring Contribution', () => {
			testComponent({ productKey: 'Contribution', ratePlanKey: 'Monthly' }, [
				'socialShare',
				'feedback',
			]);
		});

		it('should display the correct thankyou cards for GuardianWeeklyDomestic', () => {
			testComponent(
				{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'MonthlyPlus' },
				['whatNext', 'appDownloadEditions', 'newspaperArchiveBenefit'],
			);
		});

		it('should display the correct thankyou cards for HomeDelivery', () => {
			testComponent(
				{ productKey: 'HomeDelivery', ratePlanKey: 'EverydayPlus' },
				['whatNext', 'appDownloadEditions', 'newspaperArchiveBenefit'],
			);
		});

		it('should display the correct thankyou cards for SubscriptionCard', () => {
			testComponent(
				{ productKey: 'SubscriptionCard', ratePlanKey: 'EverydayPlus' },
				['whatNext', 'appDownloadEditions', 'newspaperArchiveBenefit'],
			);
		});

		it('should display the correct thankyou cards for Observer', () => {
			testComponent({ productKey: 'SubscriptionCard', ratePlanKey: 'Sunday' }, [
				'whatNext',
			]);
		});
	});

	describe('if user not signedIn', () => {
		it('should display the correct thankyou cards for Recurring Contribution', () => {
			testComponent({ productKey: 'Contribution', ratePlanKey: 'Monthly' }, [
				'signIn',
				'socialShare',
			]);
		});

		it('should display the correct thankyou cards for SupporterPlus', () => {
			testComponent({ productKey: 'SupporterPlus', ratePlanKey: 'Monthly' }, [
				'signIn',
				'appsDownload',
				'socialShare',
			]);
		});

		it('should display the correct thankyou cards for Guardian AdLite', () => {
			testComponent({ productKey: 'GuardianAdLite', ratePlanKey: 'Monthly' }, [
				'whatNext',
				'signInToActivate',
			]);
		});

		it('should display the correct thankyou cards for DigitalPlus', () => {
			testComponent(
				{ productKey: 'DigitalSubscription', ratePlanKey: 'Monthly' },
				[
					'signIn',
					'benefits',
					'appDownloadEditions',
					'newspaperArchiveBenefit',
				],
			);
		});

		it('should display the correct thankyou cards for EverydayPlus NationalDelivery Paper', () => {
			testComponent(
				{ productKey: 'NationalDelivery', ratePlanKey: 'EverydayPlus' },
				['signIn', 'subscriptionStart', 'whatNext'],
			);
		});

		it('should display the correct thankyou cards for EverydayPlus SubscriptionCard Paper', () => {
			testComponent(
				{ productKey: 'SubscriptionCard', ratePlanKey: 'EverydayPlus' },
				[
					'signIn',
					'whatNext',
					'appDownloadEditions',
					'newspaperArchiveBenefit',
				],
			);
		});

		it('should display the correct thankyou cards for GuardianWeeklyDomestic', () => {
			testComponent(
				{ productKey: 'GuardianWeeklyDomestic', ratePlanKey: 'MonthlyPlus' },
				[
					'signIn',
					'whatNext',
					'appDownloadEditions',
					'newspaperArchiveBenefit',
				],
			);
		});

		it('should display the correct thankyou cards for HomeDelivery', () => {
			testComponent(
				{ productKey: 'HomeDelivery', ratePlanKey: 'EverydayPlus' },
				[
					'signIn',
					'whatNext',
					'appDownloadEditions',
					'newspaperArchiveBenefit',
				],
			);
		});

		it('should display the correct thankyou cards for SubscriptionCard', () => {
			testComponent(
				{ productKey: 'SubscriptionCard', ratePlanKey: 'EverydayPlus' },
				[
					'signIn',
					'whatNext',
					'appDownloadEditions',
					'newspaperArchiveBenefit',
				],
			);
		});

		it('should display the correct thankyou cards for Observer', () => {
			testComponent({ productKey: 'SubscriptionCard', ratePlanKey: 'Sunday' }, [
				'signIn',
				'whatNext',
			]);
		});
	});
});
