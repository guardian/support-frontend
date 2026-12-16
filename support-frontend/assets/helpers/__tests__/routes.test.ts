import { parameteriseUrl } from 'helpers/urls/routes';
import type { PaperLandingTabHash } from 'pages/paper-subscription-landing/helpers/paperLandingProductKey';

const tests: Array<{
	input: { url: string; promoCode?: string; hash?: PaperLandingTabHash };
	expectedResult: string;
}> = [
	{
		input: { url: '/uk/subscribe/paper' },
		expectedResult: '/uk/subscribe/paper',
	},
	{
		input: { url: '/uk/subscribe/paper', promoCode: 'NEWSPAPER10' },
		expectedResult: '/uk/subscribe/paper?promoCode=NEWSPAPER10',
	},
	{
		input: {
			url: '/uk/subscribe/paper',
			promoCode: 'NEWSPAPER10',
			hash: 'HomeDelivery',
		},
		expectedResult: '/uk/subscribe/paper?promoCode=NEWSPAPER10#HomeDelivery',
	},
	{
		input: {
			url: '/uk/subscribe/paper',
			promoCode: 'NEWSPAPER10',
			hash: 'Collection',
		},
		expectedResult: '/uk/subscribe/paper?promoCode=NEWSPAPER10#Collection',
	},
];

describe('Parameterise Url', () => {
	tests.forEach((testDetails) => {
		const {
			input: { url, promoCode, hash },
			expectedResult,
		} = testDetails;
		const testName = `Url - ${url}${
			promoCode ? ` promoCode:${promoCode}` : ''
		}${hash ? ` hash:${hash}` : ''}`.trim();

		it(testName, () => {
			expect(parameteriseUrl(url, promoCode, hash)).toEqual(expectedResult);
		});
	});
});
