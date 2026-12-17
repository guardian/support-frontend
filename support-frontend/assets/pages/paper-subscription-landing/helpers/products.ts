import type { PaperRatePlanKey } from 'helpers/productCatalog';

export const getTitle = (ratePlanKey: PaperRatePlanKey) => {
	switch (ratePlanKey) {
		case 'EverydayPlus':
			return 'Every day';

		case 'SixdayPlus':
			return 'Six day';

		case 'WeekendPlus':
			return 'Weekend';

		case 'SaturdayPlus':
			return 'Saturday';

		case 'Sunday':
			return 'Sunday';
	}
};

export enum Channel {
	Observer = 'observer',
	ObserverAndGuardian = 'gardian_and_observer',
	Guardian = 'guardian',
}
export enum ObserverPrint {
	Paper = 'ObserverPaper',
	SubscriptionCard = 'ObserverSubscriptionCard',
}

export type ProductLabelProps = {
	text: string;
	channel: Channel;
};
export const getProductLabel = (
	ratePlanKey: PaperRatePlanKey,
): ProductLabelProps => {
	switch (ratePlanKey) {
		case 'Sunday':
			return {
				text: 'The Observer, digital & print',
				channel: Channel.Observer,
			};
		case 'WeekendPlus':
		case 'EverydayPlus':
			return {
				text: 'The Guardian + the Observer',
				channel: Channel.ObserverAndGuardian,
			};
		default:
			return {
				text: 'The Guardian',
				channel: Channel.Guardian,
			};
	}
};
