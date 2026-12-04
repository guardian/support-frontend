import { textLink } from 'helpers/utilities/textLink';

export function StripeDisclaimer() {
	return (
		<>
			All card payments are powered by Stripe. Read the Stripe{' '}
			{textLink('Privacy Policy', 'https://stripe.com/privacy')} and{' '}
			{textLink('Terms and conditions', 'https://stripe.com/legal/end-users')}.
		</>
	);
}
