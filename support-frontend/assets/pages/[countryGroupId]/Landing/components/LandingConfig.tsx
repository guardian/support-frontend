import type { LandingSettings } from 'helpers/globalsAndSwitches/landingSettings';

export const landingConfig: LandingSettings = {
	headingCopy: 'Get a discounted digital subscription',
	subheadingCopy: (
		<>
			We’re not owned by a billionaire or shareholders – our readers support us.
			The best way to fund our critical journalism is with an All-access digital
			subscription. <strong>Cancel auto-renewal anytime.</strong>
		</>
	),
	heroImagePrefix: 'globalLandingHero',
	promoCodes: ['INTRO_DEEP_DISCOUNT', 'INTRO_OFFER_ANNUAL', 'INTRO_OFFER'], // dev promos for testing
};
