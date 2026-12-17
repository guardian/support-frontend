import type { AbTestRegister } from '@guardian/ophan-tracker-js';
import type { Participations } from '../../abTests/models';
import {
	buildAbTestRegister,
	buildOphanPayload,
	setReferrerDataInLocalStorage,
} from '../trackingOphan';

describe('Ophan AB Payload', () => {
	it('should build a payload from participations', () => {
		const input: Participations = {
			test1: 'control',
			test2: 'variant',
		};
		const expected: AbTestRegister = {
			test1: {
				variantName: 'control',
				complete: false,
				campaignCodes: [],
			},
			test2: {
				variantName: 'variant',
				complete: false,
				campaignCodes: [],
			},
		};

		const payload: AbTestRegister = buildOphanPayload(input);
		expect(payload).toEqual(expected);
	});

	it('builds abTestRegister payload from participations', () => {
		const input: Participations = {
			test1: 'control',
			test2: 'variant',
		};
		const expected: AbTestRegister = {
			test1: {
				variantName: 'control',
				complete: false,
				campaignCodes: [],
			},
			test2: {
				variantName: 'variant',
				complete: false,
				campaignCodes: [],
			},
		};

		const payload: AbTestRegister = buildAbTestRegister(input);
		expect(payload).toEqual(expected);
	});
});

describe('Ophan referrer tracking', () => {
	const referrerUrl = 'https://www.theguardian.com/news/article';
	const referrerPageviewId = 'article-view';

	afterEach(() => {
		window.localStorage.removeItem('ophan_follow');
	});

	it('provides the top-level fields Ophan uses to override the browser referrer', () => {
		setReferrerDataInLocalStorage({ referrerUrl, referrerPageviewId });

		expect(
			JSON.parse(window.localStorage.getItem('ophan_follow') ?? 'null'),
		).toEqual({
			ref: referrerUrl,
			refViewId: referrerPageviewId,
		});
	});

	it('preserves an existing click path', () => {
		const click = JSON.stringify({
			ref: 'https://support.theguardian.com/uk/contribute',
			refViewId: 'support-view',
		});
		window.localStorage.setItem('ophan_follow', click);

		setReferrerDataInLocalStorage({ referrerUrl, referrerPageviewId });

		expect(window.localStorage.getItem('ophan_follow')).toBe(click);
	});

	it.each([{ referrerUrl }, { referrerPageviewId }])(
		'ignores incomplete referrer data %j',
		(data) => {
			setReferrerDataInLocalStorage(data);

			expect(window.localStorage.getItem('ophan_follow')).toBeNull();
		},
	);
});
