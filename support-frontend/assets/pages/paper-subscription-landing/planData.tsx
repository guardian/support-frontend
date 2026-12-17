import { type PrintProductOptions } from '@modules/product/productOptions';
import type { BenefitsCheckListData } from 'components/checkoutBenefits/benefitsCheckList';
import type {
	ActiveProductKey,
	ActiveRatePlanKey,
} from 'helpers/productCatalog';
import {
	isGuardianWeeklyDigitalProduct,
	isGuardianWeeklyGiftProduct,
} from 'pages/supporter-plus-thank-you/components/thankYouHeader/utils/productMatchers';

interface Benefits {
	label?: JSX.Element;
	items: JSX.Element[];
}

export type PlanData = {
	description: JSX.Element;
	benefits: Benefits;
	digitalRewards?: Benefits;
};

const benefitsHomeDeliveryLabel = (
	<>
		Enjoy <strong>home delivery</strong> of your newspaper
	</>
);
const benefitsSubscriptionLabel = (
	<>
		Collect in store with a <strong>subscription card</strong>
	</>
);
type PlanDataProductKey = Extract<
	ActiveProductKey,
	| 'HomeDelivery'
	| 'SubscriptionCard'
	| 'GuardianWeeklyDomestic'
	| 'GuardianWeeklyRestOfWorld'
>;

const benefitsLabel: Record<PlanDataProductKey, JSX.Element | undefined> = {
	HomeDelivery: benefitsHomeDeliveryLabel,
	SubscriptionCard: benefitsSubscriptionLabel,
	GuardianWeeklyDomestic: undefined,
	GuardianWeeklyRestOfWorld: undefined,
};

const digitalRewardsLabel = (
	<>
		Unlock <strong>full digital experience</strong>
	</>
);

const guardianDigitalRewards = [
	<>Unlimited access to the refreshed Guardian app and Guardian Feast app</>,
	<>
		Unlimited access to the Guardian Editions app so you can enjoy newspapers on
		your mobile and tablet
	</>,
	<>Digital access to the Guardian’s 200 year newspaper archive</>,
	<>Ad-free reading on the Guardian app and website</>,
	<>
		Exclusive newsletter for supporters, sent every week from the Guardian
		newsroom
	</>,
	<>Far fewer asks for support</>,
];

const weeklyDigitalRewards = [
	<>
		<strong>
			Share your digital benefits and access with up to three extra people
		</strong>
	</>,
	<>
		Uninterrupted <strong>ad-free reading</strong> on the Guardian app and
		website, with fewer asks for support
	</>,
	<>
		Unlimited access to the refreshed <strong>Guardian app</strong> and{' '}
		<strong>Guardian Feast app</strong>
	</>,
	<>
		<strong>Exclusive newsletter</strong>&nbsp;for supporters, and a weekly
		newsletter from the Guardian Weekly editor
	</>,
	<>
		Access to the Guardian’s 200-year <strong>digital archive</strong>
	</>,
	<>
		Access to the <strong>Guardian Editions app</strong> to enjoy digital
		versions of the Guardian Weekly and Long Read magazines, and the daily
		newspaper on your mobile or tablet
	</>,
];
const weeklyDigitalRewardsSimplified = [
	<>Unlimited access to the Guardian app and Guardian Feast app</>,
	<>Unlimited access to the Guardian Editions app</>,
	<>Digital access to the Guardian’s 200-year newspaper archive</>,
	<>Ad-free reading</>,
	<>Fewer asks for support</>,
	<>Exclusive supporter newsletters</>,
];
const getWeeklyDigitalRewards = (simplify?: boolean) => {
	return simplify ? weeklyDigitalRewardsSimplified : weeklyDigitalRewards;
};

const observerDigitalRewards = [
	<>Access to The Observer digital subscription</>,
];
const baseDigitalRewards = [
	...guardianDigitalRewards,
	...observerDigitalRewards,
];

const benefitGuardianSixDay = (
	<>
		The Guardian and all its supplements <strong>Monday to Saturday</strong>
	</>
);
const benefitGuardianSaturday = (
	<>
		<strong>Saturday</strong> edition of The Guardian and all its supplements
	</>
);
const benefitObserverSunday = (
	<>
		The Observer on <strong>Sunday</strong>
	</>
);
const benefitWeekly = (
	<>
		<strong>The Guardian Weekly</strong> magazine, delivered to your door
	</>
);
const getWeeklyBenefit = (simplify?: boolean) => {
	return simplify ? <>The Guardian Weekly magazine</> : benefitWeekly;
};

const getPrintBenefitsMap = (
	productKey: PlanDataProductKey,
	simplify?: boolean,
): Partial<Record<PrintProductOptions, Benefits>> => ({
	EverydayPlus: {
		label: benefitsLabel[productKey],
		items: [benefitGuardianSixDay, benefitObserverSunday],
	},
	SixdayPlus: {
		label: benefitsLabel[productKey],
		items: [benefitGuardianSixDay],
	},
	WeekendPlus: {
		label: benefitsLabel[productKey],
		items: [benefitGuardianSaturday, benefitObserverSunday],
	},
	SaturdayPlus: {
		label: benefitsLabel[productKey],
		items: [benefitGuardianSaturday],
	},
	Sunday: {
		label: benefitsLabel[productKey],
		items: [benefitObserverSunday],
	},
	NoProductOptions: {
		items: [getWeeklyBenefit(simplify)],
	},
});

const getPrintDigitalBenefitsMap = (
	simplify?: boolean,
): Partial<Record<PrintProductOptions, Benefits>> => ({
	EverydayPlus: {
		label: digitalRewardsLabel,
		items: baseDigitalRewards,
	},
	SixdayPlus: {
		label: digitalRewardsLabel,
		items: guardianDigitalRewards,
	},
	WeekendPlus: {
		label: digitalRewardsLabel,
		items: baseDigitalRewards,
	},
	SaturdayPlus: {
		label: digitalRewardsLabel,
		items: guardianDigitalRewards,
	},
	Sunday: {
		items: observerDigitalRewards,
	},
	NoProductOptions: {
		items: getWeeklyDigitalRewards(simplify),
	},
});

const printPlanDescriptions: Record<
	PlanDataProductKey,
	Partial<Record<PrintProductOptions, JSX.Element>>
> = {
	SubscriptionCard: {
		EverydayPlus: (
			<>
				Collect the Guardian and all its supplements{' '}
				<strong>Monday to Saturday</strong> and the Observer on{' '}
				<strong>Sunday</strong> in store with a subscription card
			</>
		),
		SixdayPlus: (
			<>
				Collect the Guardian and all its supplements{' '}
				<strong>Monday to Saturday</strong> in store with a subscription card
			</>
		),
		WeekendPlus: (
			<>
				Collect the Guardian and all its supplements on{' '}
				<strong>Saturday</strong> and the Observer on <strong>Sunday</strong> in
				store with a subscription card
			</>
		),
		SaturdayPlus: (
			<>
				Collect the Guardian and all its supplements on{' '}
				<strong>Saturday</strong> in store with a subscription card
			</>
		),
		Sunday: (
			<>
				Collect the Observer on <strong>Sunday</strong> in store with a
				subscription card
			</>
		),
	},
	HomeDelivery: {
		EverydayPlus: (
			<>
				The Guardian and all its supplements <strong>Monday to Saturday</strong>{' '}
				and the Observer on Sunday delivered to your door
			</>
		),
		SixdayPlus: (
			<>
				The Guardian and all its supplements <strong>Monday to Saturday</strong>{' '}
				delivered to your door
			</>
		),
		WeekendPlus: (
			<>
				The Guardian and all its supplements on <strong>Saturday</strong> and
				the Observer on <strong>Sunday</strong> delivered to your door
			</>
		),
		SaturdayPlus: (
			<>
				The Guardian and all its supplements on <strong>Saturday</strong>{' '}
				delivered to your door
			</>
		),
		Sunday: (
			<>
				The Observer on <strong>Sunday</strong> delivered to your door
			</>
		),
	},
	GuardianWeeklyDomestic: {
		NoProductOptions: <></>,
	},
	GuardianWeeklyRestOfWorld: {
		NoProductOptions: <></>,
	},
};

export default function getPlanData(
	printProductOptions: PrintProductOptions,
	productKey: PlanDataProductKey,
	simplify?: boolean,
): PlanData | undefined {
	const description = printPlanDescriptions[productKey][printProductOptions];
	if (!description) {
		return undefined;
	}
	const benefits = getPrintBenefitsMap(productKey, simplify)[
		printProductOptions
	];
	if (!benefits) {
		return undefined;
	}
	const digitalRewards =
		getPrintDigitalBenefitsMap(simplify)[printProductOptions];
	return {
		description,
		benefits,
		digitalRewards,
	};
}

const getPrintProductOptions = (
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): PrintProductOptions | undefined => {
	switch (productKey) {
		case 'HomeDelivery':
		case 'SubscriptionCard':
			return ratePlanKey as PrintProductOptions;
		case 'GuardianWeeklyDomestic':
		case 'GuardianWeeklyRestOfWorld':
			return isGuardianWeeklyGiftProduct(productKey, ratePlanKey)
				? undefined
				: 'NoProductOptions';
		default:
			return undefined;
	}
};
const isPlanDataProductKey = (
	productKey: ActiveProductKey,
): productKey is PlanDataProductKey => productKey in printPlanDescriptions;

export function getPrintPlusDigitalBenefits(
	productKey: ActiveProductKey,
	ratePlanKey: ActiveRatePlanKey,
): BenefitsCheckListData[] | undefined {
	const isWeeklyDigital = isGuardianWeeklyDigitalProduct(
		productKey,
		ratePlanKey,
	);

	const printProductOptions = getPrintProductOptions(productKey, ratePlanKey);
	if (!printProductOptions || !isPlanDataProductKey(productKey)) {
		return undefined;
	}

	const ratePlanData = getPlanData(
		printProductOptions,
		productKey,
		isWeeklyDigital,
	);
	if (!ratePlanData) {
		return undefined;
	}

	const benefits = ratePlanData.benefits.items.map((item) => ({
		text: item,
		isChecked: true,
	}));
	if (ratePlanData.digitalRewards) {
		const digitalBenefits = ratePlanData.digitalRewards.items.map((item) => ({
			text: item,
			isChecked: true,
		}));
		return benefits.concat(digitalBenefits);
	}
	return benefits;
}
