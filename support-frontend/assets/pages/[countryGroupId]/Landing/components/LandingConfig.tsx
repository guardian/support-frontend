import type { LandingSettings } from 'helpers/globalsAndSwitches/landingSettings';

export const landingConfig: LandingSettings = {
	headingCopy: 'Get a discounted digital subscription',
	subheadingCopy: (
		<>
			We’re not owned by a billionaire or shareholders – our readers support us.
			The best way to fund our critical journalism is with an All-access digital
			subscription.
			<br />
			<strong>Cancel auto-renewal anytime.</strong>
		</>
	),
	heroImagePrefix: 'globalLandingHero',
	promoCodes: ['INTRO_DEEP_DISCOUNT', 'INTRO_OFFER_ANNUAL', 'INTRO_OFFER'], // dev promos for testing
	// TODO: replace this placeholder with the actual terms and conditions.
	tsAndCsItem: (
		<div>
			* All-access digital offer is £6/month for X months, then £X/month
			afterwards unless you cancel. Offer only available to new subscribers who
			do not have an existing subscription with the Guardian. Offer starts on
			the Xst/th/rd January and ends on the Xst/th/rd January 2027.
		</div>
	),
};
