// ----- Imports ----- //
import { storage } from '@guardian/libs';
import type {
	AbTestRegister,
	ComponentEvent,
	TAction,
	TComponentType,
} from '@guardian/ophan-tracker-js';
import { getViewId, record } from '@guardian/ophan-tracker-js';
import { testIsActive } from 'helpers/abTests/abtest';
import type { Participations } from 'helpers/abTests/models';
import type { ReferrerAcquisitionData } from 'helpers/tracking/acquisitions';

// Re-export types for backward compatibility
export type OphanAction = TAction;
export type OphanComponentType = TComponentType;
export type OphanComponentEvent = ComponentEvent;

// ----- Functions ----- //
const trackComponentEvents = (componentEvent: ComponentEvent): void =>
	record({
		componentEvent,
	});

const trackBFCacheLoad = (): void =>
	trackComponentEvents({
		component: {
			componentType: 'BF_CACHE',
		},
		action: 'VIEW',
	});

export const buildOphanPayload = (
	participations: Participations,
): AbTestRegister => {
	const activeTests: Array<[string, string]> =
		Object.entries(participations).filter(testIsActive);

	return activeTests.reduce<AbTestRegister>(
		(
			payload: AbTestRegister,
			participation: [string, string],
		): AbTestRegister => {
			const ophanABEvent = {
				variantName: participation[1],
				complete: false,
				campaignCodes: [],
			};
			return {
				...payload,
				[participation[0]]: ophanABEvent,
			};
		},
		{},
	);
};

export const buildAbTestRegister = (
	participations: Participations,
): AbTestRegister => buildOphanPayload(participations);

const trackAbTests = (participations: Participations): void => {
	const abRegister = buildOphanPayload(participations);

	if (Object.keys(abRegister).length === 0) {
		return;
	}
	record({
		abTestRegister: abRegister,
	});
};

// Ophan reads ophan_follow once and copies its top-level fields onto the
// initial event. storage.local.set would wrap those fields in { value }.
const setReferrerDataInLocalStorage = ({
	referrerUrl,
	referrerPageviewId,
}: ReferrerAcquisitionData): void => {
	if (
		referrerUrl &&
		referrerPageviewId &&
		!storage.local.getRaw('ophan_follow')
	) {
		storage.local.setRaw(
			'ophan_follow',
			JSON.stringify({ refViewId: referrerPageviewId, ref: referrerUrl }),
		);
	}
};

const getPageViewId = (): string => getViewId();

export {
	trackComponentEvents,
	trackBFCacheLoad,
	trackAbTests,
	setReferrerDataInLocalStorage,
	getPageViewId,
};
