import { storage } from '@guardian/libs';
import { SupportRegionId } from '@modules/internationalisation/countryGroup';
import type * as StripeElements from '@stripe/react-stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '__mocks__/settingsMock';
import { AbParticipationsProvider } from 'contexts/AbParticipationsContext';
import { FeatureSwitchesProvider } from 'contexts/FeatureSwitchesContext';
import { fallBackLandingPageSelection } from 'helpers/abTests/landingPageAbTests';
import type { Participations } from 'helpers/abTests/models';
import type * as Fetch from 'helpers/async/fetch';
import { fetchJson } from 'helpers/async/fetch';
import {
	clearThankYouOrder,
	getThankYouOrder,
	setThankYouOrder,
} from '../checkout/helpers/sessionStorage';
import { OneTimeCheckoutComponent } from './oneTimeCheckoutComponent';

const mockConfirmPayment = jest.fn();

jest.mock('@stripe/react-stripe-js', () => {
	const stripeElements = jest.requireActual<typeof StripeElements>(
		'@stripe/react-stripe-js',
	);
	const elements = {
		getElement: (type: unknown) => (type === PaymentElement ? {} : null),
		submit: () => Promise.resolve({}),
	};
	function PaymentElement({
		onFocus,
		onChange,
	}: {
		onFocus: () => void;
		onChange: (event: { complete: boolean }) => void;
	}) {
		return (
			<button
				type="button"
				onClick={() => {
					onFocus();
					onChange({ complete: true });
				}}
			>
				Choose PayPal with Stripe
			</button>
		);
	}
	return {
		...stripeElements,
		PaymentElement,
		useElements: () => elements,
		useStripe: () => ({
			createPaymentMethod: () =>
				Promise.resolve({
					paymentMethod: { type: 'paypal', id: 'pm_test', paypal: {} },
				}),
			confirmPayment: mockConfirmPayment,
		}),
	};
});

jest.mock('components/recaptcha/recaptcha', () => ({
	Recaptcha: ({
		onRecaptchaCompleted,
	}: {
		onRecaptchaCompleted: (token: string) => void;
	}) => (
		<button type="button" onClick={() => onRecaptchaCompleted('test-token')}>
			Complete security check
		</button>
	),
}));

jest.mock('helpers/async/fetch', () => ({
	...jest.requireActual<typeof Fetch>('helpers/async/fetch'),
	fetchJson: jest.fn(),
}));

jest.mock('../checkout/components/PersonalEmailFields', () => ({
	PersonalEmailFields: () => null,
}));

const email = 'supporter@example.com';
const amount = 20;
const redirect = jest.fn();

beforeEach(() => {
	redirect.mockClear();
	const location = window.location;
	jest.spyOn(window, 'location', 'get').mockReturnValue({
		...location,
		get href() {
			return location.href;
		},
		set href(url: string) {
			redirect(url, getThankYouOrder());
		},
	});
});

afterEach(() => {
	jest.restoreAllMocks();
	storage.local.remove('enableStripePaymentElement');
	clearThankYouOrder();
});

function renderCheckout(
	result: Record<string, unknown>,
	participations: Participations = {},
) {
	jest.mocked(fetchJson).mockResolvedValue(result);
	render(
		<FeatureSwitchesProvider>
			<Elements stripe={null}>
				<AbParticipationsProvider participations={participations}>
					<OneTimeCheckoutComponent
						supportRegionId={SupportRegionId.UK}
						appConfig={{ ...window.guardian, user: { id: 'supporter', email } }}
						stripePublicKey="unused"
						countryId="GB"
						useStripeExpressCheckout={false}
						landingPageSettings={fallBackLandingPageSelection}
						oneTimeCheckoutSettings={{
							name: 'CONTROL',
							heading: 'Support just once',
							subheading: '',
							amounts: {
								amounts: [amount],
								defaultAmount: amount,
								hideChooseYourAmount: false,
							},
						}}
						userAttributes={{}}
					/>
				</AbParticipationsProvider>
			</Elements>
		</FeatureSwitchesProvider>,
	);
}

function submitPayPalCheckout(result: Record<string, unknown>) {
	renderCheckout(result);
	fireEvent.click(screen.getByRole('radio', { name: 'PayPal' }));
	fireEvent.click(screen.getByRole('button', { name: /with PayPal/ }));
}

it('stores the pending order before redirecting to PayPal for approval', async () => {
	const approvalUrl = 'https://paypal.example.com/approve';
	submitPayPalCheckout({
		type: 'success',
		data: { approvalUrl, paymentId: 'pay-123' },
	});

	await waitFor(() => expect(redirect).toHaveBeenCalledTimes(1));
	expect(redirect).toHaveBeenCalledWith(approvalUrl, {
		paymentReference: 'pay-123',
		firstName: '',
		email,
		paymentMethod: 'PayPal',
		status: 'pending',
		supportRegionId: SupportRegionId.UK,
		finalAmount: amount,
	});
});

it('clears the previous order if PayPal payment creation fails', async () => {
	setThankYouOrder({
		firstName: '',
		email,
		paymentMethod: 'PayPal',
		status: 'success',
	});
	submitPayPalCheckout({
		type: 'error',
		error: { message: 'Payment unavailable' },
	});

	await screen.findByText('Sorry, something went wrong.');
	expect(getThankYouOrder()).toBeUndefined();
	expect(redirect).not.toHaveBeenCalled();
});

it('stores the public Stripe payment intent on the receipt before confirming PayPal', async () => {
	const paymentIntentId = 'pi_checkout';
	const clientSecret = 'pi_checkout_secret_abc';
	const atConfirmation = jest.fn();
	mockConfirmPayment.mockImplementation(
		({ clientSecret: secret }: { clientSecret: string }) => {
			atConfirmation(secret, getThankYouOrder());
			return Promise.resolve({ error: { message: 'Redirect cancelled' } });
		},
	);
	storage.local.set('enableStripePaymentElement', 'On');
	renderCheckout(
		{ type: 'requiresconfirmation', data: { clientSecret, paymentIntentId } },
		{ stripePaymentElementTest: 'variant' },
	);
	fireEvent.click(
		screen.getByRole('button', { name: 'Choose PayPal with Stripe' }),
	);
	fireEvent.click(
		screen.getByRole('button', { name: 'Complete security check' }),
	);
	fireEvent.click(screen.getByRole('button', { name: /Support us with/ }));

	await waitFor(() =>
		expect(atConfirmation).toHaveBeenCalledWith(clientSecret, {
			paymentReference: paymentIntentId,
			firstName: '',
			email,
			paymentMethod: 'Stripe',
			status: 'pending',
			supportRegionId: SupportRegionId.UK,
			finalAmount: amount,
		}),
	);
});
