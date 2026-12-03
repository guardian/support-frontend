import { expect, test } from '@playwright/test';
import { setupPage } from '../utils/page';

type Scenario = {
	id: string;
	checkoutPath: string;
	expectedCopy: string[];
	unexpectedCopy?: string[];
	expectedLink?: string;
};

const scenarios: Scenario[] = [
	{
		id: 'C01-one-off-contribution',
		checkoutPath: '/uk/one-time-checkout',
		expectedCopy: [],
		unexpectedCopy: [
			'Subscription auto-renews',
			'Cooling-off rights:',
			'We may change the subscription price',
		],
	},
	{
		id: 'C02-recurring-contribution',
		checkoutPath: '/uk/checkout?product=Contribution&ratePlan=Monthly',
		expectedCopy: ['This payment auto-renews monthly until you cancel.'],
		unexpectedCopy: [
			'Cooling-off rights:',
			'We may change the subscription price',
		],
	},
	{
		id: 'C06-digital-plus-monthly',
		checkoutPath: '/uk/checkout?product=DigitalSubscription&ratePlan=Monthly',
		expectedCopy: [
			'Subscription auto-renews monthly. Pay £',
			'Cooling-off rights: you can cancel with immediate effect within 14 days of sign-up',
			'We may change the subscription price in the future by giving 30 days notice.',
			'For more important information about your subscription click here.',
		],
		expectedLink:
			'https://www.theguardian.com/info/digital-plus-pre-contract-information',
	},
	{
		id: 'C11-all-access-monthly-promo',
		checkoutPath:
			'/uk/checkout?product=SupporterPlus&ratePlan=Monthly&promoCode=E2E_TEST_SPLUS_MONTHLY',
		expectedCopy: [
			'Subscription auto-renews monthly. Pay £',
			'We’ll remind you 1 week before your first higher payment',
			'Cooling-off rights: you can cancel with immediate effect within 14 days of sign-up or your first higher payment',
			'We may change the subscription price in the future by giving 30 days notice.',
			'For more important information about your subscription click here.',
		],
		expectedLink:
			'https://www.theguardian.com/info/all-access-digital-pre-contract-information',
	},
	{
		id: 'C18-guardian-weekly-uk-annual',
		checkoutPath:
			'/uk/checkout?product=GuardianWeeklyDomestic&ratePlan=AnnualPlus',
		expectedCopy: [
			'Subscription auto-renews annually.',
			'Cooling-off rights: you can cancel with immediate effect anytime from sign-up until 14 days after you receive your first magazine',
			'We may change the subscription price in the future by giving 30 days notice.',
			'For more important information about your subscription click here.',
		],
		expectedLink:
			'https://www.theguardian.com/info/guardian-weekly-subscription-pre-contract-information',
	},
	{
		id: 'C37-newspaper-subscription-card',
		checkoutPath: '/uk/checkout?product=SubscriptionCard&ratePlan=SixdayPlus',
		expectedCopy: [
			'Subscription auto-renews monthly.',
			'Cooling-off rights: you can cancel with immediate effect anytime from sign-up until 14 days after you receive or are entitled to collect your first newspaper',
			'We may change the subscription price in the future by giving 30 days notice.',
			'For more important information about your subscription click here.',
		],
		expectedLink:
			'https://www.theguardian.com/info/newspaper-subscription-pre-contract-information',
	},
];

const viewports = [
	{ name: 'desktop', width: 1440, height: 1000 },
	{ name: 'mobile', width: 375, height: 812 },
];

test.describe('DMCCA checkout copy and layout on CODE', () => {
	for (const scenario of scenarios) {
		test(`${scenario.id}`, async ({ context, page, baseURL }, testInfo) => {
			await context.addInitScript(() => {
				if (
					window.location.protocol === 'http:' ||
					window.location.protocol === 'https:'
				) {
					// Guardian storage.local reads JSON envelopes under the raw flag key.
					window.localStorage.setItem(
						'enableDMCCLayoutDigital',
						JSON.stringify({ value: 'On' }),
					);
					window.localStorage.setItem(
						'enableDMCCLayoutPrint',
						JSON.stringify({ value: 'On' }),
					);
				}
			});

			const copyByViewport: Array<{ name: string; text: string }> = [];

			for (const viewport of viewports) {
				await page.setViewportSize({
					width: viewport.width,
					height: viewport.height,
				});
				await setupPage(page, context, baseURL, scenario.checkoutPath);
				await expect(
					page.getByRole('radio', { name: 'Credit/Debit card' }),
				).toBeVisible();

				copyByViewport.push({
					name: viewport.name,
					text: await page.locator('body').innerText(),
				});

				await testInfo.attach(`${scenario.id}-${viewport.name}`, {
					body: await page.screenshot({ fullPage: true }),
					contentType: 'image/png',
				});

				if (scenario.expectedLink) {
					await expect
						.soft(
							page.locator(`a[href="${scenario.expectedLink}"]`),
							`${scenario.id} should render the expected link on ${viewport.name}`,
						)
						.toBeVisible();
				}
			}

			expect(
				await page.evaluate(() => ({
					digital: window.localStorage.getItem('enableDMCCLayoutDigital'),
					print: window.localStorage.getItem('enableDMCCLayoutPrint'),
				})),
			).toEqual({
				digital: JSON.stringify({ value: 'On' }),
				print: JSON.stringify({ value: 'On' }),
			});

			for (const { name, text } of copyByViewport) {
				for (const expected of scenario.expectedCopy) {
					expect(
						text,
						`${scenario.id} should render "${expected}" on ${name}`,
					).toContain(expected);
				}

				for (const unexpected of scenario.unexpectedCopy ?? []) {
					expect(
						text,
						`${scenario.id} should not render "${unexpected}" on ${name}`,
					).not.toContain(unexpected);
				}

				if (scenario.expectedCopy.length > 1) {
					const positions = scenario.expectedCopy.map((copy) =>
						text.indexOf(copy),
					);
					expect(positions).toEqual(
						[...positions].sort((first, second) => first - second),
					);
				}

				expect(text).not.toMatch(
					/£X|\[insert|\[month\/months\]|\[year\/years\]/,
				);
			}
		});
	}
});
