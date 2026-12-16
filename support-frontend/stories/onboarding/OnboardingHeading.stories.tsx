import OnboardingHeading from 'components/onboarding/heading';
import {
	OnboardingInviteeSteps,
	OnboardingSteps,
} from 'components/onboarding/onboardingSteps';

export default {
	title: 'Onboarding/OnboardingHeading',
	component: OnboardingHeading,
	parameters: {
		layout: 'fullscreen',
	},
};

export const Summary = {
	args: {
		flow: 'supporter',
		onboardingStep: OnboardingSteps.Summary,
		productKey: 'SupporterPlus',
	},
};

export const GuardianApp = {
	args: {
		flow: 'supporter',
		onboardingStep: OnboardingSteps.GuardianApp,
		productKey: 'SupporterPlus',
	},
};

export const FeastApp = {
	args: {
		flow: 'supporter',
		onboardingStep: OnboardingSteps.FeastApp,
		productKey: 'SupporterPlus',
	},
};

export const DigitalPlus = {
	args: {
		flow: 'supporter',
		onboardingStep: OnboardingSteps.DigitalPlus,
		productKey: 'DigitalSubscription',
	},
};

export const InviteeGuardianApp = {
	args: {
		flow: 'invitee',
		onboardingStep: OnboardingInviteeSteps.GuardianApp,
	},
};

export const InviteeDigitalPlus = {
	args: {
		flow: 'invitee',
		onboardingStep: OnboardingInviteeSteps.DigitalPlus,
	},
};
